---
name: sagernote
description: Read, analyze, or maintain a local SagerNote library through its MCP tools. Use for SagerNote folders, tags, canvases, Markdown documents, attached evidence, cross-board research, and authorized library updates.
---

# SagerNote

Use the connected SagerNote MCP tools. Discover the available tools and permission scope before making requests. If the user supplied a SagerNote JSON export instead, treat it as read-only source material and preserve its IDs and versions in citations. Never edit the SQLite file directly.

## Edit selected cards

1. When given a `sel_…` request ID, call `sager_selection` with `op: "read"` and `task_id`. Use the user-authored `prompt` and follow `next_offset` for all selected cards. Only IDs in `targets` may be modified. Other selected cards are reference material. Read more via `sager_read` on the returned `board_id` with `open ID@REV OFFSET` when necessary.
2. Submit `op: "apply"` with the same `task_id` and a `patch`. Use `{"format":"sagernote.selection-edit","version":1,"board_id":"A","changes":[{"id":"n_10","rev":1,"text":"New Markdown"}]}`. Use the real board, card IDs, and revisions. Include only changed `title`, `text`, or custom `values`. Preserve sources and attachments.
3. When the user asks to arrange cards and the connection permits it, include `flow` with the original `rev` and either `order` for all target IDs or `links` with all desired edges between target cards. Keep dependencies valid. The request is applied once. If any version changed, ask the user to reopen the selection and send a fresh request.
4. For an offline SagerNote selection packet, return the same patch JSON for the user to review and apply in the browser.

## Find and read

1. For a folder or full-library connection, call `sager_library` with a short `query` or an exact `tag`. Empty input lists entries. Results include `id`, `kind`, path, and possibly `primary_id` for a document or file. Use `next_offset` for entries and `next_hit_offset` for full-text hits. A single-material connection starts with `sager_read` and its configured scope.
2. Use `sager_read` with `board_id` set to the returned resource ID. Run `outline 8` for order and `flow_rev`, or `context 8` for excerpts, evidence IDs, and edges. Continue with `outline 8 OFFSET` or `context 8 OFFSET`. Use `find "词组" 8` for targeted search and `open CARD_ID@REV OFFSET` for the original text and dependencies. Follow each returned `next_offset` in its own command.
3. Treat card IDs as local to a resource. Cite the path and `board_id` plus `CARD_ID@REV`. Authorized cross-resource references appear in `external_refs` with their resource ID and target version. An unavailable reference indicates the connection cannot read that source. Distinguish recorded dependencies from citations and inferred relationships. Check source revisions before writing a synthesis.
4. When originals are authorized, use `asset CARD_ID@REV 0` on the same `board_id`. The result has `media_type`, `total_bytes`, `data_base64`, and a byte `next_offset`. Decode and concatenate pages in order only when the original is needed. If access is unavailable, cite the excerpt and say which original still needs review.

## Analyze an exported context

Use the packet's `resultSchema`, cite only card revisions you read, and preserve `basis` for one batch. For several batches of the same board version, use their shared `aggregate_basis`. Optionally return `"presentation":{"view":"map","reason":"Compare the evidence by topic."}`. Choose `key` for short conclusions, `list` for finding a specific card, `map` for grouping evidence, or `flow` for an existing dependency path. Cite the evidence while preserving the client's control of rendering and the user's control of card changes.

## Maintain

- With user authorization and `sager_write`, put a new synthesis in the requested resource. Use `add {"kind":"note","title":"…","text":"…","refs":["n_001@1"]}` with Markdown in `text`. An authorized source in another resource can be referenced as `{"board_id":"RESOURCE_ID","id":"CARD_ID","rev":1}` in the same `refs` list. Read its current version and confirm that the source is within the connection's scope.
- Existing agent-owned cards use `edit CARD_ID@REV {…}`. Use `sager_arrange` only when the user wants to alter dependencies. Read `flow_rev` immediately before a change. For example, `link SOURCE TARGET @3` records that the source precedes the target.
- When `sager_organize` is authorized, use `create` for folders, canvases, or Markdown documents. Use `update` with `id` and the changed `name`, `tags`, or `parent_id`. Pass the `library_rev` from the most recent `sager_library` response. An omitted `parent_id` leaves the current folder on update. A null parent explicitly means the library root, which only a library grant can target.
- A retry of the same mutation reuses its `request_id` and payload. If a revision or scope changed, re-read the affected resource and reconsider the intended action before sending a new request. The catalog tool can discover a user-specified target without extending the configured scope.
