# Warmr tools

## warmr.handles.list

List the owner’s handles and available phones. Ask for Instagram and TikTok handles, Facebook profile names and their phones. A saved name does not prove a login.

## warmr.handles.register

Register an owner-supplied handle on the chosen phone, even if it is offline. With one onboarding yes for automatic drafts at suggested times, set draft_delay_minutes=5 and confirmed=true. To disable automatic drafts with owner approval, set draft_delay_minutes=0 and confirmed=true. Never infer consent or phone.

## warmr.clips.prepare

Prepare a single MP4 or MOV for a listed account. PUT only those bytes to the private put_url with the returned content_type, no other credentials. Never print the URL. Then confirm.

## warmr.clips.confirm

After a successful PUT, verify and register the uploaded clip. This does not schedule it.

## warmr.clips.plan

Plan a confirmed upload. If run_id is returned, report its status and time and stop. Otherwise omit scheduled_at for a suggested local time after onboarding. Show the day and time. Only automatic=true permits scheduling without asking again. A custom time needs a fresh yes.

## warmr.clips.schedule

Repeat the original arguments and plan_id, including time_zone when set. For an automatic draft omit scheduled_at and confirmed. Set confirmed=true only after the owner approves a custom plan. If the reply is lost or the time changes, check clips.plan with the same upload_id. Never reschedule an existing run.

## warmr.clips.status

Read the queued draft run by run_id. Queued is not proof that a phone saved the draft.
