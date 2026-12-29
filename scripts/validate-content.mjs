import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const contentDir = path.join(root, 'content');
const subjectsPath = path.join(contentDir, 'subjects.json');

const errors = [];
const warnings = [];

function fail(msg) {
  errors.push(msg);
}

function warn(msg) {
  warnings.push(msg);
}

function readJson(filePath) {
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch (err) {
    fail(`Invalid JSON in ${path.relative(root, filePath)}: ${err.message}`);
    return null;
  }
}

const isoDateRe = /^\d{4}-\d{2}-\d{2}$/;
const slugRe = /^[a-z0-9][a-z0-9-]*$/;

if (!fs.existsSync(subjectsPath)) {
  fail('Missing content/subjects.json');
} else {
  const subjects = readJson(subjectsPath);
  if (!Array.isArray(subjects)) {
    fail('content/subjects.json must be an array');
  } else {
    const subjectIds = new Set();
    let totalCategories = 0;
    let totalTopics = 0;
    const globalTopicKeys = new Set();
    const globalTopicIds = new Map();

    for (const subject of subjects) {
      if (!subject.id || !slugRe.test(subject.id)) {
        fail(`Invalid subject id: "${subject.id}"`);
        continue;
      }
      if (subjectIds.has(subject.id)) {
        fail(`Duplicate subject id: "${subject.id}"`);
      }
      subjectIds.add(subject.id);

      for (const field of ['name', 'description', 'icon']) {
        if (!subject[field] || typeof subject[field] !== 'string') {
          fail(`Subject "${subject.id}" missing string field "${field}"`);
        }
      }
      if (typeof subject.order !== 'number') {
        fail(`Subject "${subject.id}" missing numeric "order"`);
      }

      const subjectDir = path.join(contentDir, 'subjects', subject.id);
      const catsFile = path.join(subjectDir, 'categories.json');
      if (!fs.existsSync(catsFile)) {
        warn(`Subject "${subject.id}" has no categories.json yet`);
        continue;
      }

      const categories = readJson(catsFile);
      if (!Array.isArray(categories)) {
        fail(`${path.relative(root, catsFile)} must be an array`);
        continue;
      }

      const catIds = new Set();
      for (const cat of categories) {
        if (!cat.id || !slugRe.test(cat.id)) {
          fail(`Invalid category id "${cat.id}" in subject "${subject.id}"`);
          continue;
        }
        if (catIds.has(cat.id)) {
          fail(`Duplicate category id "${cat.id}" in subject "${subject.id}"`);
        }
        catIds.add(cat.id);
        totalCategories++;

        if (!cat.name || !cat.description) {
          fail(`Category "${subject.id}/${cat.id}" missing name or description`);
        }
        if (typeof cat.order !== 'number') {
          fail(`Category "${subject.id}/${cat.id}" missing numeric "order"`);
        }
      }

      // Inspect subdirectories inside subjectDir
      const entries = fs.readdirSync(subjectDir, { withFileTypes: true });
      for (const entry of entries) {
        if (!entry.isDirectory()) continue;
        const catId = entry.name;
        if (!catIds.has(catId)) {
          fail(`Directory "content/subjects/${subject.id}/${catId}" is not declared in categories.json`);
          continue;
        }

        const catDir = path.join(subjectDir, catId);
        const files = fs.readdirSync(catDir).filter((f) => f.endsWith('.json'));
        for (const file of files) {
          const fullPath = path.join(catDir, file);
          const rel = path.relative(root, fullPath);
          const topic = readJson(fullPath);
          if (!topic) continue;

          totalTopics++;
          const expectedId = path.basename(file, '.json');
          if (topic.id !== expectedId) {
            fail(`${rel}: topic.id ("${topic.id}") must match filename ("${expectedId}")`);
          }
          if (!slugRe.test(topic.id || '')) {
            fail(`${rel}: invalid topic id "${topic.id}"`);
          }
          if (topic.subjectId !== subject.id) {
            fail(`${rel}: subjectId ("${topic.subjectId}") does not match folder ("${subject.id}")`);
          }
          if (topic.categoryId !== catId) {
            fail(`${rel}: categoryId ("${topic.categoryId}") does not match folder ("${catId}")`);
          }

          const key = `${topic.subjectId}/${topic.categoryId}/${topic.id}`;
          if (globalTopicKeys.has(key)) {
            fail(`Duplicate topic path: ${key}`);
          }
          globalTopicKeys.add(key);

          if (globalTopicIds.has(topic.id)) {
            warn(`Topic slug "${topic.id}" appears in multiple locations: ${globalTopicIds.get(topic.id)} and ${key}`);
          } else {
            globalTopicIds.set(topic.id, key);
          }

          for (const field of ['title', 'summary', 'addedDate']) {
            if (!topic[field] || typeof topic[field] !== 'string') {
              fail(`${rel}: missing required string field "${field}"`);
            }
          }
          if (topic.addedDate && !isoDateRe.test(topic.addedDate)) {
            fail(`${rel}: addedDate "${topic.addedDate}" must be YYYY-MM-DD`);
          }
          if (topic.updatedDate && !isoDateRe.test(topic.updatedDate)) {
            fail(`${rel}: updatedDate "${topic.updatedDate}" must be YYYY-MM-DD`);
          }
          if (!Array.isArray(topic.tags)) {
            fail(`${rel}: "tags" must be an array`);
          }
          if (!Array.isArray(topic.keyRules)) {
            fail(`${rel}: "keyRules" must be an array`);
          }
          if (!Array.isArray(topic.sections)) {
            fail(`${rel}: "sections" must be an array`);
          } else {
            for (const [si, sec] of topic.sections.entries()) {
              if (!sec.heading) {
                fail(`${rel}: section[${si}] missing "heading"`);
              }
              if (sec.codeExamples) {
                if (!Array.isArray(sec.codeExamples)) {
                  fail(`${rel}: section[${si}].codeExamples must be an array`);
                } else {
                  for (const [ci, ex] of sec.codeExamples.entries()) {
                    if (!ex.code || !ex.language || !ex.explanation) {
                      fail(`${rel}: section[${si}].codeExamples[${ci}] must include language, code, and explanation`);
                    }
                  }
                }
              }
            }
          }
          if (topic.practiceQuestion !== undefined) {
            if (
              !topic.practiceQuestion ||
              typeof topic.practiceQuestion !== 'object' ||
              !topic.practiceQuestion.question ||
              typeof topic.practiceQuestion.question !== 'string'
            ) {
              fail(`${rel}: "practiceQuestion" must be an object with a non-empty string "question"`);
            } else if (
              topic.practiceQuestion.tasks !== undefined &&
              (!Array.isArray(topic.practiceQuestion.tasks) ||
                topic.practiceQuestion.tasks.some((t) => typeof t !== 'string' || !t.trim()))
            ) {
              fail(`${rel}: "practiceQuestion.tasks" must be an array of non-empty strings`);
            }
          } else if (!topic.isSample) {
            warn(`${rel}: non-sample topic is missing a comprehensive "practiceQuestion"`);
          }
          if (!Array.isArray(topic.sources)) {
            fail(`${rel}: "sources" must be an array`);
          } else if (!topic.isSample && topic.sources.length === 0) {
            warn(`${rel}: non-sample topic has no source link in "sources"`);
          }
        }
      }
    }

    console.log(
      `Content summary: ${subjectIds.size} subjects, ${totalCategories} categories, ${totalTopics} topics`
    );
  }
}

if (warnings.length > 0) {
  console.log('\nWarnings:');
  for (const w of warnings) console.log(`  - ${w}`);
}

if (errors.length > 0) {
  console.error('\nValidation errors:');
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}

console.log('Validation passed.');
