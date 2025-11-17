Quick notes for frontend development

- Autocomplete component uses `/api/aux/{type}` endpoints. Allowed types: `companies`, `positions`, `schools`, `degrees`, `skills`, `sources`.
- To enable create-if-not-exists the component calls POST `/api/aux/{type}` with `{ name }`.
