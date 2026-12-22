We installed two npm packages in a fresh project, then installed them again in a second project with the network disabled in Lumen. Both projects ended up running the same file. Here’s how it got there.

A package manager needs to answer three different questions. Which version did the author ask for? Which exact packages did we select? Where can this machine find their bytes? In Lumen we keep those answers in the manifest, the lockfile and a local store. We can see why they’re separate with a dependency tree small enough to follow by hand.

## Start with an empty store

We ran these commands with Lumen 0.1.10 on Linux. The temporary directory gives us a private store so an earlier install can’t make our first run look like a cache hit. Keep the same shell open for the rest of the experiment.

```bash
work=$(mktemp -d)
export LUMEN_STORE_DIR="$work/store"
mkdir "$work/first" "$work/second"
cd "$work/first"
lumen add is-odd@3.0.1
cat package.json
cat lumen.lock
```

Lumen printed `Installed 2 packages`. We only asked for one. The new manifest lists `is-odd` at exactly `3.0.1`, while the lock also contains `is-number@6.0.0`.

Here’s the interesting part of the lock, with the archive URLs and integrity fields left out.

```javascript
{
  "pins": { "is-odd": "3.0.1" },
  "packages": {
    "is-odd@3.0.1": {
      "ranges": { "is-number": "^6.0.0" },
      "deps": { "is-number": "6.0.0" }
    },
    "is-number@6.0.0": { "ranges": {}, "deps": {} }
  }
}
```

The package author gave us a range. Our resolver turned that range into an edge pointing to a particular version. A later publication could change the best answer to a fresh lookup. The edge in our lock stays put.

The [package manager runs in Rust](https://github.com/lucid-softworks/lumen/blob/15738152d0271ac879c569178e9368e130ea58e5/crates/lumen-cli/src/pm.rs#L109-L167). The CLI can read a manifest, resolve versions, fetch archives and lay out the project without starting the JavaScript engine. Later, when we actually run `require("is-odd")`, the runtime gets an ordinary filesystem tree to follow.

## What can we do before the registry finishes replying?

In our little graph the second request depends on the first. We don’t know that we need `is-number` until we’ve seen the dependencies of `is-odd`. Multiply that delay by the depth of a real application’s dependency tree and even a fast connection can spend a lot of time waiting.

An npm metadata document can describe years of releases. We index individual release records by their byte ranges as the response arrives. When a complete record looks promising, we may already have enough information to **ask about** its children. We still need the complete, validated document to **select** the parent version and download the corresponding archive.

That distinction lets us get a head start without making an incomplete document authoritative. Suppose a later part of the response changes which release satisfies the request. We may have fetched metadata we don’t use, but we haven’t installed the speculative version.

We bound that extra work on the public npm registry. A document can trigger previews for at most eight direct children, with a limit of 32 per install. Previews skip optional dependencies, stay on the same registry and can’t trigger further previews. If several parents want different versions of the same dependency, they can share a metadata request and make different selections from the response.

Peer dependencies complicate that decision. A compatible provider pinned by the project takes precedence during a fresh resolution. Otherwise we look for a compatible version already in the graph. We can start fetching information about a missing required peer early, but we have to wait for the providers before making the choice. An optional peer alone doesn’t justify a new lookup.

## Follow the links

Back in the first project, inspect the directory entries themselves.

```bash
readlink node_modules/is-odd
readlink node_modules/.lumen/graph
readlink node_modules/.lumen/graph/is-odd@3.0.1/node_modules/is-number
```

The first link points to `.lumen/graph/is-odd@3.0.1/node_modules/is-odd`. The second points to an absolute directory under `$LUMEN_STORE_DIR/graphs/`. The third points to `../../is-number@6.0.0/node_modules/is-number`.

Follow the path as if you were the module loader. The application can see its direct dependency, `is-odd`. Inside that package, the loader can walk to the surrounding `node_modules` directory and find a link to the version of `is-number` selected for it. We don’t need to make every transitive dependency a top-level dependency of your application.

If another package wants a different version of `is-number`, its local link can lead somewhere else. There’s a limit to this representation. We give each version of a package one set of dependency links per graph. Two instances of the **same** package version that need different peer environments can’t be represented by that one directory. We recommend keeping the original manager for projects that need those peer-specific snapshots.

## Two projects and one inode

Now copy only the two files we’d commit to a repository.

```bash
cp package.json lumen.lock "$work/second/"
cd "$work/second"
lumen install --offline --frozen-lockfile
lumen -e 'console.log(require("is-odd")(7))'
lumen install --offline --frozen-lockfile
```

The first install reported two packages. The program printed `true`. The second install reported `Already up to date`. The two flags answer different questions. Frozen mode insists that the lock describes the manifest and a complete graph. Offline mode requires the data to be available locally. An up-to-date lock alone can’t supply a missing archive.

On Linux, we can go one step further. Ask the filesystem for the device, inode and hard-link count of each entry file, following symlinks.

```bash
cd "$work"
stat -Lc '%d %i %h %n' first/node_modules/is-odd/index.js second/node_modules/is-odd/index.js
find store -samefile first/node_modules/is-odd/index.js
```

Our two paths had the same device and inode. The hard-link count was **two**. We also found exactly two names for that inode inside the store. One was the file stored under its content digest. The other was the entry in the shared graph.

Where are the two project copies? Neither project needed to add a hard link. Both projects use symlinks to reach the same graph directory. Adding a third identical project can leave the file’s hard-link count unchanged.

That’s why the store needs a filesystem that supports hard links, while a project can live on a different filesystem. It also explains why you should treat installed packages as read-only. Editing a dependency in place can change what another project executes.

## How we recognize the second install

We could parse the entire lock, rebuild the dependency graph in memory and compare every resolved edge to what’s on disk. That’s a lot of work to discover we’ve already done it.

Instead we write a disposable binary install plan alongside the shared graph. The [plan key](https://github.com/lucid-softworks/lumen/blob/15738152d0271ac879c569178e9368e130ea58e5/crates/lumen-cli/src/pm/plan.rs#L10-L29) covers the root requests, operating system, CPU architecture, npm and JSR registry endpoints, the chosen lockfile name and its contents. The absolute path of the application directory isn’t in that list. That’s why moving from `first` to `second` can reuse the plan.

The platform matters because an optional dependency may apply only to a particular CPU or operating system. The registry matters because the same name can resolve against different sources. Even a purely cosmetic edit to the lockfile can change the key, since we include the lockfile bytes.

On a hit, we check the recorded files and links. The [metadata record](https://github.com/lucid-softworks/lumen/blob/15738152d0271ac879c569178e9368e130ea58e5/crates/lumen-cli/src/pm/plan.rs#L47-L64) includes file length and modification time, plus inode and mode on Unix. We can avoid reading and hashing every file on an unchanged install. This is an optimization for a trusted, private store. Metadata alone can’t establish that arbitrary file contents are trustworthy.

The [attachment step](https://github.com/lucid-softworks/lumen/blob/15738152d0271ac879c569178e9368e130ea58e5/crates/lumen-cli/src/pm/install.rs#L482-L524) then checks the project’s installed marker, graph link and direct dependencies. In `second`, the first run had to create those links. The next run could leave them alone. That’s the difference between the two messages we saw.

A missing or damaged plan sends us back through the normal installation path. We can check cached files against the archive index, use a verified cached archive or download it again when networking is allowed. The lock is the durable record. You don’t commit a machine’s binary plan.

## What happens to an existing lockfile?

The empty directory in our experiment is why we got `lumen.lock`. In an existing project, we first look for a supported lockfile. If several are present, we prefer the manager named by `packageManager`. Otherwise we look for a pnpm v9 lock, a text Bun lock, an npm shrinkwrap or package lock, then a Lumen lock.

An unchanged install leaves a supported third-party lock byte-for-byte intact. Adding or removing a dependency can rewrite that same file, including its formatting and comments. We won’t take over a nonempty `node_modules` directory we don’t manage. Use a clean checkout when trying this on an existing project.

There’s a useful failure to try in a disposable copy. Change `"3.0.1"` in the manifest to `"^3.0.1"` and run the frozen install again. We got `package.json differs from lumen.lock` even though the existing version satisfies the new range. The request changed, and frozen mode checks that too.

## JSR at install time

The same machinery can install a JSR package. In a fresh directory, run `lumen add jsr:@std/assert`. Here’s the entire application in `check.mjs`.

```javascript
import { assertEquals } from "@std/assert";
assertEquals(2 + 2, 4);
```

The `jsr:` prefix selects the registry during installation. We fetch an npm-compatible build and the application imports the scoped name. With npm and Bun locks we can represent that dependency as an npm alias. In a Lumen or pnpm project we preserve the JSR range.

This is also why installing a JSR package doesn’t imply the presence of [Deno globals](/blog/bun). The installer can give the loader a file. What happens when that file reaches for a host API is a runtime question.

For the supported lockfile formats, registry overrides and current limits, see the [package manager guide](https://github.com/lucid-softworks/lumen/blob/15738152d0271ac879c569178e9368e130ea58e5/docs/package-manager.md). In particular, Lumen doesn’t run native build scripts, and removing a dependency leaves shared files available for other projects. When you finish the experiment, unset `LUMEN_STORE_DIR` in that shell to go back to your usual store.
