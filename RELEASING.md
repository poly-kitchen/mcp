# Releasing

Every package has the version of the `plk` it carries.

1. Release `plk` x.y.z: the packages take its binaries from `https://poly.kitchen/dl/plk/x.y.z/`.
2. `node scripts/version.mjs x.y.z`, commit, push. GitHub tests the packages on the five systems.
3. `git tag vx.y.z && git push --tags`. GitHub tests again, publishes to npm, then to the MCP registry.

npm trusts the workflow `publish.yml` of this repository, so there is no token to renew. A package must exist on npm before npm can trust a workflow for it, so its first version is published by hand:

```bash
npm login
node scripts/build.mjs && node scripts/publish.mjs
npm trust github @polykitchen/NAME --repo poly-kitchen/mcp --file publish.yml --allow-publish
```
