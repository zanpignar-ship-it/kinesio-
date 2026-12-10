-- Amending a statement in TRACES (amendDds, 72 hours after it became AVAILABLE, same reference number).
-- A submitted shipment may be reopened (submitted -> ready) only while TRACES holds its statement as AVAILABLE,
-- by marking it AMENDING and changing nothing else. Once corrected and ready it becomes submitted again
-- through the usual ready -> submitted transition (the DDS reference number stays).
create or replace function private.shipment_guard() returns trigger
language plpgsql set search_path = '' as $$
begin
  if old.status = 'submitted' then
    if new.status = 'ready' and old.traces_status = 'AVAILABLE' and new.traces_status = 'AMENDING'
       and (to_jsonb(new) - array['status', 'updated_at', 'traces_status', 'traces_message', 'traces_checked_at'])
           is not distinct from (to_jsonb(old) - array['status', 'updated_at', 'traces_status', 'traces_message', 'traces_checked_at']) then
      return new;
    end if;
    if new.status not in ('submitted', 'rejected')
       or (to_jsonb(new) - array['status', 'updated_at', 'traces_status', 'traces_message', 'traces_checked_at'])
          is distinct from (to_jsonb(old) - array['status', 'updated_at', 'traces_status', 'traces_message', 'traces_checked_at']) then
      raise exception 'A submitted shipment is read-only' using errcode = 'P0001', hint = 'LT_SHIPMENT_LOCKED';
    end if;
  elsif new.status = 'submitted' then
    if old.status <> 'ready' or coalesce(trim(new.dds_reference_no), '') = '' then
      raise exception 'Only a ready shipment with a DDS reference can be submitted' using errcode = 'P0001', hint = 'LT_SHIPMENT_NOT_READY';
    end if;
  end if;
  return new;
end;
$$;
