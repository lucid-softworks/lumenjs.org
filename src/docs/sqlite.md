The runtime provides a synchronous subset of `node:sqlite`. Use an in-memory database to experiment without creating a file.

## Open a database

Save the example as `database.mjs` and run `lumen database.mjs`. The connection owns the in-memory database until you close it.

```javascript
import { DatabaseSync } from "node:sqlite";

const db = new DatabaseSync(":memory:");
db.exec("CREATE TABLE notes (title TEXT)");
const insert = db.prepare("INSERT INTO notes VALUES (?)");
insert.run("First note");
const note = db.prepare("SELECT title FROM notes").get();
console.log(note.title);
db.close();
```

## Store data on disk

Pass a filename such as `"notes.db"` instead of `":memory:"` to reopen the same database on later runs. Use `CREATE TABLE IF NOT EXISTS` when initializing a persistent database. Each call to `insert.run` adds another row.

## System requirements

Lumen loads the system SQLite library. On Linux, the dynamic loader needs to find `libsqlite3.so.0`. On NixOS, include the SQLite library directory in `LD_LIBRARY_PATH` before running the CLI.
