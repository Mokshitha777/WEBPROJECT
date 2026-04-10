const express = require("express");
const neo4j = require("neo4j-driver");
const cors = require("cors");
const path = require("path");

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// 🔴 YOUR CREDENTIALS
const driver = neo4j.driver(
  "neo4j+s://451245eb.databases.neo4j.io",
  neo4j.auth.basic("451245eb", "bc5JxS4kFYVX--3pkoHDH2l0EfxZT4Ki5UyQvLEG_E4")
);

// ✅ Get tasks (per user)
app.get("/tasks", async (req, res) => {
  const { username } = req.query;
  const session = driver.session();

  try {
    const result = await session.run(
      `MATCH (u:User {username:$username})-[:HAS_TASK]->(t)
       RETURN 
         t.text AS text,
         t.deadline AS deadline,
         t.created AS created`,
      { username }
    );

    const tasks = result.records.map(r => ({
      text: r.get("text"),
      deadline: r.get("deadline"),
      created: r.get("created")
    }));

    res.json(tasks);
  } catch (error) {
    res.status(500).send(error.message);
  } finally {
    await session.close();
  }
});

// ✅ Add task (per user)
app.post("/addTask", async (req, res) => {
  const { text, deadline, username } = req.body; // 🔥 FIXED

  const session = driver.session();

  try {
    await session.run(
      `MERGE (u:User {username:$username})
       CREATE (t:Task {
         text: $text,
         deadline: $deadline,
         username: $username,
         created: datetime()
       })
       CREATE (u)-[:HAS_TASK]->(t)`,
      { text, deadline, username } // 🔥 FIXED
    );

    res.send("Task added");
  } catch (error) {
    res.status(500).send(error.message);
  } finally {
    await session.close();
  }
});

// ✅ Get notes (per user)
app.get("/notes", async (req, res) => {
  const { username } = req.query;
  const session = driver.session();

  try {
    const result = await session.run(
      `MATCH (u:User {username:$username})-[:HAS_NOTE]->(n)
       RETURN n`,
      { username }
    );

    const notes = result.records.map(r => r.get("n").properties);
    res.json(notes);
  } catch (error) {
    res.status(500).send(error.message);
  } finally {
    await session.close();
  }
});

// ✅ Add note (per user)
app.post("/addNote", async (req, res) => {
  const { text, username } = req.body;
  const session = driver.session();

  try {
    await session.run(
      `MERGE (u:User {username:$username})
       CREATE (n:Note {text:$text, date:"today"})
       CREATE (u)-[:HAS_NOTE]->(n)`,
      { text, username }
    );

    res.send("Note added");
  } catch (error) {
    res.status(500).send(error.message);
  } finally {
    await session.close();
  }
});

// 🚀 Start server
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log("Server running");
});