import test from "node:test";
import assert from "node:assert/strict";
import { searchClientSkills, inferCategory, SKILL_TAXONOMY, SKILL_CATEGORIES } from "./skillTaxonomy.ts";

test("Skill Taxonomy: the category list is exactly the catalogue's", () => {
  assert.deepEqual([...SKILL_CATEGORIES], Object.keys(SKILL_TAXONOMY));
  for (const cat of SKILL_CATEGORIES) {
    assert.ok(Array.isArray(SKILL_TAXONOMY[cat]), `Expected array for ${cat}`);
    assert.ok(SKILL_TAXONOMY[cat].length > 0, `Expected items for ${cat}`);
  }
});

test("Skill Autocomplete: 'py' suggests Python, PyTorch, Pytest, PySpark", () => {
  const results = searchClientSkills("py");
  const names = results.map((r) => r.name);

  assert.ok(names.includes("Python"), `Expected Python in ${names}`);
  assert.ok(names.includes("PyTorch"), `Expected PyTorch in ${names}`);
  assert.ok(names.includes("Pytest"), `Expected Pytest in ${names}`);
  assert.ok(names.includes("PySpark"), `Expected PySpark in ${names}`);

  // Popular Python ranks first
  assert.equal(names[0], "Python");
});

test("Skill Autocomplete: 'rea' suggests React, React Native, React Query", () => {
  const results = searchClientSkills("rea");
  const names = results.map((r) => r.name);

  assert.ok(names.includes("React"), `Expected React in ${names}`);
  assert.ok(names.includes("React Native"), `Expected React Native in ${names}`);
  assert.ok(names.includes("React Query"), `Expected React Query in ${names}`);
});

test("Skill Autocomplete: 'post' suggests PostgreSQL, Postman", () => {
  const results = searchClientSkills("post");
  const names = results.map((r) => r.name);

  assert.ok(names.includes("PostgreSQL"), `Expected PostgreSQL in ${names}`);
  assert.ok(names.includes("Postman"), `Expected Postman in ${names}`);
});

test("Skill Category Inference", () => {
  assert.equal(inferCategory("Python"), "Programming Languages");
  assert.equal(inferCategory("React"), "Frontend");
  assert.equal(inferCategory("FastAPI"), "Backend");
  assert.equal(inferCategory("Docker"), "Cloud and DevOps");
  assert.equal(inferCategory("Pytest"), "Testing");
  assert.equal(inferCategory("PostgreSQL"), "Databases");
  assert.equal(inferCategory("Artificial Intelligence"), "AI / Machine Learning");
  assert.equal(inferCategory("NonExistentCustomSkill"), "Other");
});

test("Skill Autocomplete: 'Artificial Intelligence' and 'ai' suggests AI skills", () => {
  const aiResults = searchClientSkills("ai");
  const aiNames = aiResults.map((r) => r.name.toLowerCase());
  assert.ok(
    aiNames.some((n) => n.includes("ai") || n.includes("artificial intelligence")),
    `Expected AI skills in ${aiNames}`
  );

  const directResults = searchClientSkills("Artificial Intelligence");
  const directNames = directResults.map((r) => r.name);
  assert.ok(directNames.includes("Artificial Intelligence"));
});

