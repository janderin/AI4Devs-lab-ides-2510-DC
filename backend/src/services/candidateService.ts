import prisma from '../../prismaClient';

const CURRENT_WORKING_DATE = new Date('2100-01-01T00:00:00.000Z');

// Note: we removed complex normalization fallback; the server expects either
// - application/json with arrays/objects, or
// - multipart/form-data where nested fields are provided as valid JSON strings
// Example multipart value (bash):
// -F 'workExperiences=[{"company":"Acme","position":"Dev","startDate":"2019-01-01","endDate":"2021-01-01"}]'

export default {
  async list({ page = 1, pageSize = 10, q, status }: any) {
    const where: any = { deleted: false };
    if (q) {
      where.OR = [
        { name: { contains: q, mode: 'insensitive' } },
        { surname: { contains: q, mode: 'insensitive' } },
        { email: { contains: q, mode: 'insensitive' } },
      ];
    }
    if (status) where.status = { name: status };

    const total = await prisma.candidate.count({ where });
    const items = await prisma.candidate.findMany({
      where,
      skip: (page - 1) * pageSize,
      take: pageSize,
      select: { id: true, name: true, surname: true, email: true, status: true },
      orderBy: { createdAt: 'desc' },
    });

    return { total, items };
  },

  async getById(id: number) {
    return prisma.candidate.findUnique({
      where: { id },
      include: { workExperiences: true, knowledges: true, skills: true, achievements: true, status: true, source: true, state: true },
    });
  },

  async create(payload: any) {
    // Validate uniqueness of email (including soft-deleted)
    const existing = await prisma.candidate.findUnique({ where: { email: payload.email } });
    if (existing) {
      if (existing.deleted) {
        const err: any = new Error('Candidate exists but deleted');
        err.code = 'DELETED_EXISTS';
        err.existingId = existing.id;
        throw err;
      }
      const err: any = new Error('Email already exists');
      err.code = 'P2002';
      throw err;
    }

    // Handle create-if-not-exists for auxiliaries
    const sourceId = payload.source ? await upsertByName('source', payload.source) : null;

    // Prepare nested creations and log for debugging
    const mappedWorkExperiences = await mapWorkExperiences(payload.workExperiences || []);
    const mappedKnowledges = await mapKnowledges(payload.knowledges || []);
    const mappedSkills = await mapSkills(payload.skills || []);
    const mappedAchievements = await mapAchievements(payload.achievements || []);

    // debug logs (helpful when payloads are not producing nested records)
    console.debug('Creating candidate with nested data sizes:', {
      workExperiences: mappedWorkExperiences.length,
      knowledges: mappedKnowledges.length,
      skills: mappedSkills.length,
      achievements: mappedAchievements.length,
    });
    console.debug('Mapped sample items (first element if any):', {
      workExperiences: mappedWorkExperiences[0] || null,
      knowledges: mappedKnowledges[0] || null,
      skills: mappedSkills[0] || null,
      achievements: mappedAchievements[0] || null,
    });

    const candidate = await prisma.candidate.create({
      data: {
        name: payload.name,
        surname: payload.surname,
        email: payload.email,
        phone: payload.phone,
        status: { connect: { id: Number(payload.statusId) } },
        state: payload.stateId ? { connect: { id: Number(payload.stateId) } } : undefined,
        source: sourceId ? { connect: { id: sourceId } } : undefined,
        cvFilePath: payload.cvFilePath || '',
        workExperiences: mappedWorkExperiences.length ? { create: mappedWorkExperiences } : undefined,
        knowledges: mappedKnowledges.length ? { create: mappedKnowledges } : undefined,
        skills: mappedSkills.length ? { create: mappedSkills } : undefined,
        achievements: mappedAchievements.length ? { create: mappedAchievements } : undefined,
      },
      include: { workExperiences: true, knowledges: true, skills: true, achievements: true },
    });

    return candidate;
  },

  async update(id: number, payload: any) {
    const candidate = await prisma.candidate.findUnique({ where: { id } });
    if (!candidate) throw new Error('Not found');

    // if email changed, check uniqueness
    if (payload.email && payload.email !== candidate.email) {
      const existing = await prisma.candidate.findUnique({ where: { email: payload.email } });
      if (existing) {
        const err: any = new Error('Email already exists');
        err.code = 'P2002';
        throw err;
      }
    }

    const sourceId = payload.source ? await upsertByName('source', payload.source) : null;

    // Update main fields
    const updated = await prisma.candidate.update({
      where: { id },
      data: {
        name: payload.name,
        surname: payload.surname,
        email: payload.email,
        phone: payload.phone,
        status: payload.statusId ? { connect: { id: Number(payload.statusId) } } : undefined,
        state: payload.stateId ? { connect: { id: Number(payload.stateId) } } : undefined,
        source: sourceId ? { connect: { id: sourceId } } : undefined,
        cvFilePath: payload.cvFilePath || undefined,
      },
      include: { workExperiences: true, knowledges: true, skills: true, achievements: true },
    });

    // Replace sub-entities: delete existing and create new ones for simplicity
    if (payload.workExperiences) {
      await prisma.candidate_WorkExperience.deleteMany({ where: { candidateId: id } });
      await prisma.candidate_WorkExperience.createMany({ data: await mapWorkExperiences(payload.workExperiences, id) });
    }
    if (payload.knowledges) {
      await prisma.candidate_Knowledge.deleteMany({ where: { candidateId: id } });
      await prisma.candidate_Knowledge.createMany({ data: await mapKnowledges(payload.knowledges, id) });
    }
    if (payload.skills) {
      await prisma.candidate_Skill.deleteMany({ where: { candidateId: id } });
      await prisma.candidate_Skill.createMany({ data: await mapSkills(payload.skills, id) });
    }
    if (payload.achievements) {
      await prisma.candidate_Achievement.deleteMany({ where: { candidateId: id } });
      await prisma.candidate_Achievement.createMany({ data: await mapAchievements(payload.achievements, id) });
    }

    return prisma.candidate.findUnique({ where: { id } });
  },

  async softDelete(id: number) {
    return prisma.candidate.update({ where: { id }, data: { deleted: true } });
  },

  async restore(id: number) {
    return prisma.candidate.update({ where: { id }, data: { deleted: false } });
  },
};

async function upsertByName(model: string, name: string) {
  const models: any = {
    source: prisma.source,
    company: prisma.company,
    position: prisma.position,
    school: prisma.school,
    degree: prisma.degree,
    skill: prisma.skill,
  };
  const repo = models[model];
  if (!repo) return null;
  const nm = (name || '').toString().trim();
  if (!nm) return null;
  const existing = await repo.findUnique({ where: { name: nm } });
  if (existing) {
    console.debug(`upsertByName(${model}): found existing id=${existing.id} name="${nm}"`);
    return existing.id;
  }
  const created = await repo.create({ data: { name: nm } });
  console.debug(`upsertByName(${model}): created id=${created.id} name="${nm}"`);
  return created.id;
}

async function mapWorkExperiences(items: any[] = [], candidateId?: number) {
  // Normalize input: accept array, single object, or JSON string (including PowerShell-style double quotes)
  let src: any = items || [];
  if (typeof src === 'string') {
    try {
      src = JSON.parse(src);
    } catch (e) {
      // Expect valid JSON string for multipart fields; if parsing fails, return empty
      return [];
    }
  }
  if (!Array.isArray(src)) src = [src];

  const mapped = await Promise.all(
    src.map(async (it: any) => {
      const companyId = await upsertByName('company', it.company);
      const positionId = await upsertByName('position', it.position);
      if (!companyId || !positionId) return null; // skip invalid entries
      const startDate = new Date(it.startDate);
      const endDate = it.endDate ? new Date(it.endDate) : CURRENT_WORKING_DATE;
      if (candidateId) return { candidateId, companyId, positionId, startDate, endDate };
      return { company: { connect: { id: companyId } }, position: { connect: { id: positionId } }, startDate, endDate };
    })
  );
  return mapped.filter(Boolean);
}

async function mapKnowledges(items: any[] = [], candidateId?: number) {
  let src: any = items || [];
  if (typeof src === 'string') {
    try {
      src = JSON.parse(src);
    } catch (e) {
      return [];
    }
  }
  if (!Array.isArray(src)) src = [src];

  const mapped = await Promise.all(
    src.map(async (it: any) => {
      const schoolId = await upsertByName('school', it.school);
      const degreeId = await upsertByName('degree', it.degree);
      if (!schoolId || !degreeId) return null;
      const startDate = new Date(it.startDate);
      const endDate = it.endDate ? new Date(it.endDate) : CURRENT_WORKING_DATE;
      if (candidateId) return { candidateId, schoolId, degreeId, startDate, endDate };
      return { school: { connect: { id: schoolId } }, degree: { connect: { id: degreeId } }, startDate, endDate };
    })
  );
  return mapped.filter(Boolean);
}

async function mapSkills(items: any[] = [], candidateId?: number) {
  let src: any = items || [];
  if (typeof src === 'string') {
    try {
      src = JSON.parse(src);
    } catch (e) {
      return [];
    }
  }
  if (!Array.isArray(src)) src = [src];

  const mapped = await Promise.all(
    src.map(async (it: any) => {
      const skillId = await upsertByName('skill', it.skill);
      if (!skillId) return null;
      const level = Number(it.level) || 1;
      if (candidateId) return { candidateId, skillId, level };
      return { skill: { connect: { id: skillId } }, level };
    })
  );
  return mapped.filter(Boolean);
}

async function mapAchievements(items: any[] = [], candidateId?: number) {
  let src: any = items || [];
  if (typeof src === 'string') {
    try {
      src = JSON.parse(src);
    } catch (e) {
      return [];
    }
  }
  if (!Array.isArray(src)) src = [src];

  const mapped = await Promise.all(
    src.map(async (it: any) => {
      const companyId = await upsertByName('company', it.company);
      if (!companyId) return null;
      const date = new Date(it.date);
      const achievement = it.achievement;
      if (candidateId) return { candidateId, companyId, date, achievement };
      return { company: { connect: { id: companyId } }, date, achievement };
    })
  );
  return mapped.filter(Boolean);
}
