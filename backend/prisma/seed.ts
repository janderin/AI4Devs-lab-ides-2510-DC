import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  // Ensure Spain country exists (Country.name is not unique in schema)
  let country = await prisma.country.findFirst({ where: { name: 'España' } });
  if (!country) {
    country = await prisma.country.create({ data: { name: 'España', code: 'ES' } });
  }

  const provinces = [
    'Álava', 'Albacete', 'Alicante', 'Almería', 'Asturias', 'Ávila', 'Badajoz', 'Balears', 'Barcelona',
    'Burgos', 'Cáceres', 'Cádiz', 'Cantabria', 'Castellón', 'Ciudad Real', 'Córdoba', 'Coruña', 'Cuenca',
    'Girona', 'Granada', 'Guadalajara', 'Guipúzcoa', 'Huelva', 'Huesca', 'Jaén', 'León', 'Lleida', 'Lugo',
    'Madrid', 'Málaga', 'Murcia', 'Navarra', 'Ourense', 'Palencia', 'Las Palmas', 'Pontevedra', 'La Rioja',
    'Salamanca', 'Santa Cruz de Tenerife', 'Segovia', 'Sevilla', 'Soria', 'Tarragona', 'Teruel', 'Toledo',
    'Valencia', 'Valladolid', 'Bizkaia', 'Zamora', 'Zaragoza'
  ];

  for (const name of provinces) {
    const existingState = await prisma.state.findFirst({ where: { name, countryId: country.id } });
    if (!existingState) {
      await prisma.state.create({ data: { name, countryId: country.id } });
    }
  }

  const sources = ['LinkedIn', 'InfoJobs', 'Web', 'Referral'];
  for (const s of sources) {
    await prisma.source.upsert({ where: { name: s }, update: {}, create: { name: s } });
  }

  const statuses = ['Búsqueda Activa', 'Trabajando'];
  for (const st of statuses) {
    await prisma.status.upsert({ where: { name: st }, update: {}, create: { name: st } });
  }

  console.log('Seed finished.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
