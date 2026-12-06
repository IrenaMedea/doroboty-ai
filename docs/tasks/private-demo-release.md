# Private AIPH3 demo release

Prepare the static prototype for invited participants using synthetic data. Make the local release gate reproducible, check older drafts and recovery, and prevent stale tabs from replacing a newer local save.

## Verification

- Run the full release gate with Node.js 24 and a provisioned Playwright browser. Build and publish the contents of dist only.
- Reopen a legacy draft, edit it and submit it with the optional project fields empty. Export a scenario and restore it in a fresh browser context.
- Check that two tabs starting from the same snapshot cannot overwrite each other. Keep unsaved input visible in the stale editor and explain how to copy it and reload. Export before switching browsers or resetting.
- Compare npm audit results for the complete dependency tree and runtime packages. Review FEATURES.md for any product behavior changes.

## Private publication

Use an HTTPS host that enforces access for invited participants across the entire site, including direct asset URLs. Verify denial in a signed-out window before sharing the link. Use a scoped test account, publish an offer, submit a synthetic application and confirm the employer decision persists after reload. Stop sharing if the gate or journey fails. Retain the previous verified static artifact and restore it through the hosting provider if needed. Export browser data before testing a rollback. Confirm the host, release owner and participant contact before publishing.

## Artifact inspection and local rollback

Audit the static output inventory against tracked public assets and screen for credential signatures without displaying candidate values. Deploy only the verified dist directory. Reject malformed imported company links at render time and keep custom logo requests under the application base. Preserve legacy scenario imports and test the rendered fallback and form validation.

Rehearse rollback locally on the same origin using the previous Git revision and the current artifact. Save and export a synthetic draft in the current version, then switch to the previous artifact and verify both stored-state compatibility and recovery by import in a clean browser context.
