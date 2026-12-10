# Authorized Routes

Protect routes by access key, required roles, and external authentication providers.

## Version config location

Configure this at:

- `gitpagedocs/docs/versions/<version>/config.json`

## Global auth section

Use top-level `auth` in version config:

- `accessKeys`: map of key ids to expected secrets
- `rolesStorageKey`: localStorage key for role bootstrap
- `providers`: external providers list (`authjs`, `clerk`, `firebase`, `jwt`)

## Route-level authorization

Inside each route (`routesMd`, `routesHtml`, `routesVideo`):

- `authorization.accessKeyId`
- `authorization.requiredRoles`
- `authorization.requireExternalAuth`
- `authorization.allowedProviders`

## Phases

### Phase A - Access key

Set `authorization.accessKeyId` and define that key in `auth.accessKeys`.

### Phase B - Roles

Set `authorization.requiredRoles` with one or more roles.

Roles can come from:

- query param `?authRoles=admin,maintainer`
- localStorage (`rolesStorageKey`)
- external provider claims

### Phase C - External providers

Set `authorization.requireExternalAuth=true` and optionally `allowedProviders`.

Supported adapters:

- Auth.js (`type: "authjs"`)
- Clerk (`type: "clerk"`)
- Firebase Auth (`type: "firebase"`)
- Custom JWT (`type: "jwt"`)

## Example

```json
{
  "auth": {
    "accessKeys": {
      "docsKey": "open-gitpagedocs-docs"
    },
    "providers": [
      { "type": "authjs", "enabled": true, "sessionEndpoint": "/api/auth/session" },
      { "type": "jwt", "enabled": true, "tokenStorageKey": "git-page-docs:jwt-token" }
    ]
  },
  "routesMd": [
    {
      "id": 6,
      "path": {
        "en": "gitpagedocs/docs/versions/0.0.38/en/md/authorized-routes.md",
        "pt": "gitpagedocs/docs/versions/0.0.38/pt/md/authorized-routes.md",
        "es": "gitpagedocs/docs/versions/0.0.38/es/md/authorized-routes.md"
      },
      "authorization": {
        "accessKeyId": "docsKey",
        "requiredRoles": ["maintainer"],
        "requireExternalAuth": true,
        "allowedProviders": ["authjs", "jwt"]
      }
    }
  ]
}
```

> Version: 0.0.38
