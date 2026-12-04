import { PrismaClient as PgPrismaClient } from '@prisma/client';
import { getSqliteClient } from '../src/lib/prisma.js';

const toPg = process.argv.includes('--to-pg');

const pg = new PgPrismaClient({ log: ['error'] });
const sqlite = getSqliteClient();

const source = toPg ? sqlite : pg;
const target = toPg ? pg : sqlite;
const direction = toPg ? 'Local SQLite -> Railway PostgreSQL' : 'Railway PostgreSQL -> Local SQLite';

async function upsertAll(model, rows, stripFields = []) {
  for (const row of rows) {
    const clean = { ...row };
    for (const f of stripFields) delete clean[f];
    await target[model].upsert({
      where: { id: clean.id },
      update: clean,
      create: clean,
    });
  }
}

async function pruneMissing(model, sourceRows) {
  const ids = sourceRows.map((r) => r.id);
  if (ids.length === 0) {
    await target[model].deleteMany({});
  } else {
    await target[model].deleteMany({
      where: { id: { notIn: ids } },
    });
  }
}

async function main() {
  console.log(`Syncing (${direction})...`);

  const [
    users,
    teams,
    teamMembers,
    projects,
    applications,
    milestones,
    supervisorLogs,
    evaluations,
    resources,
  ] = await Promise.all([
    source.user.findMany(),
    source.team.findMany(),
    source.teamMember.findMany(),
    source.project.findMany(),
    source.projectApplication.findMany(),
    source.milestone.findMany(),
    source.supervisorLog.findMany(),
    source.evaluation.findMany(),
    source.resource.findMany(),
  ]);

  // 1. Upsert in foreign-key dependency order
  await upsertAll('user', users);
  await upsertAll('team', teams);
  await upsertAll('teamMember', teamMembers);
  await upsertAll('project', projects);
  await upsertAll('projectApplication', applications);
  await upsertAll('milestone', milestones);
  await upsertAll('supervisorLog', supervisorLogs);
  await upsertAll('evaluation', evaluations);
  await upsertAll('resource', resources);

  // 2. When mirroring Railway -> Local SQLite, remove rows deleted on Railway
  if (!toPg) {
    await pruneMissing('resource', resources);
    await pruneMissing('evaluation', evaluations);
    await pruneMissing('supervisorLog', supervisorLogs);
    await pruneMissing('milestone', milestones);
    await pruneMissing('projectApplication', applications);
    await pruneMissing('project', projects);
    await pruneMissing('teamMember', teamMembers);
    await pruneMissing('team', teams);
    await pruneMissing('user', users);
  }

  console.log(
    `Synced: ${users.length} users, ${teams.length} teams, ${projects.length} projects, ` +
      `${applications.length} applications, ${milestones.length} milestones, ` +
      `${supervisorLogs.length} logs, ${evaluations.length} evaluations.`
  );
}

main()
  .catch((err) => {
    console.error('Sync failed:', err.message);
    process.exit(1);
  })
  .finally(async () => {
    await pg.$disconnect();
    await sqlite.$disconnect();
  });
