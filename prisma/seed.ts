import { PrismaClient } from '@prisma/client';
import * as fs from 'fs';
import * as path from 'path';

const prisma = new PrismaClient();

function parseCSV(content: string): any[] {
  const lines = content.trim().split('\n');
  const headers = lines[0].split(',');
  
  return lines.slice(1).map(line => {
    const values = line.split(',');
    const obj: any = {};
    headers.forEach((header, i) => {
      obj[header.trim()] = values[i]?.trim() || '';
    });
    return obj;
  });
}

async function main() {
  console.log('🌱 Seeding database...');

  // Clear existing data
  await prisma.auditLog.deleteMany();
  await prisma.draft.deleteMany();
  await prisma.docChunk.deleteMany();
  await prisma.transaction.deleteMany();
  await prisma.holding.deleteMany();
  await prisma.performanceAU.deleteMany();
  await prisma.member.deleteMany();

  // Load CSV files
  const dataDir = path.join(process.cwd(), 'data');
  
  // Seed members
  const membersCSV = fs.readFileSync(path.join(dataDir, 'members.csv'), 'utf-8');
  const members = parseCSV(membersCSV);
  
  for (const member of members) {
    await prisma.member.create({
      data: {
        member_id: member.member_id,
        given_name: member.given_name,
        family_name: member.family_name,
        dob: member.dob,
        postcode: member.postcode,
        salary_aud: parseFloat(member.salary_aud),
        risk_profile: member.risk_profile,
        preservation_age: parseInt(member.preservation_age),
        retirement_age_goal: parseInt(member.retirement_age_goal),
        current_option_code: member.current_option_code,
      },
    });
  }
  console.log(`✅ Seeded ${members.length} members`);

  // Seed holdings
  const holdingsCSV = fs.readFileSync(path.join(dataDir, 'holdings.csv'), 'utf-8');
  const holdings = parseCSV(holdingsCSV);
  
  for (const holding of holdings) {
    await prisma.holding.create({
      data: {
        member_id: holding.member_id,
        option_code: holding.option_code,
        units: parseFloat(holding.units),
        nav_aud: parseFloat(holding.nav_aud),
        as_of_date: holding.as_of_date,
      },
    });
  }
  console.log(`✅ Seeded ${holdings.length} holdings`);

  // Seed transactions
  const transactionsCSV = fs.readFileSync(path.join(dataDir, 'transactions.csv'), 'utf-8');
  const transactions = parseCSV(transactionsCSV);
  
  for (const tx of transactions) {
    await prisma.transaction.create({
      data: {
        member_id: tx.member_id,
        tx_date: tx.tx_date,
        tx_type: tx.tx_type,
        amount_aud: parseFloat(tx.amount_aud),
      },
    });
  }
  console.log(`✅ Seeded ${transactions.length} transactions`);

  // Seed performance data
  const perfCSV = fs.readFileSync(path.join(dataDir, 'perf_au.csv'), 'utf-8');
  const perfData = parseCSV(perfCSV);
  
  for (const perf of perfData) {
    await prisma.performanceAU.create({
      data: {
        option_code: perf.option_code,
        option_name: perf.option_name,
        mgmt_fee_bps: parseInt(perf.mgmt_fee_bps),
        peer_fee_bps: parseInt(perf.peer_fee_bps),
        return_1y: parseFloat(perf['1y']),
        return_3y: parseFloat(perf['3y']),
        return_5y: parseFloat(perf['5y']),
        srri_band: perf.srri_band,
        drawdown_band: perf.drawdown_band,
      },
    });
  }
  console.log(`✅ Seeded ${perfData.length} performance records`);

  // Seed document chunks
  const docsDir = path.join(process.cwd(), 'docs');
  const pdsContent = fs.readFileSync(path.join(docsDir, 'pds_stub.txt'), 'utf-8');
  const tmdContent = fs.readFileSync(path.join(docsDir, 'tmd_stub.txt'), 'utf-8');

  // Chunk PDS
  const pdsParagraphs = pdsContent.split('\n\n').filter(p => p.trim());
  for (let i = 0; i < pdsParagraphs.length; i++) {
    const text = pdsParagraphs[i].trim();
    const tags = extractTags(text);
    
    await prisma.docChunk.create({
      data: {
        doc_id: 'PDS',
        title: 'Product Disclosure Statement',
        chunk_idx: i + 1,
        text,
        tags,
      },
    });
  }

  // Chunk TMD
  const tmdParagraphs = tmdContent.split('\n\n').filter(p => p.trim());
  for (let i = 0; i < tmdParagraphs.length; i++) {
    const text = tmdParagraphs[i].trim();
    const tags = extractTags(text);
    
    await prisma.docChunk.create({
      data: {
        doc_id: 'TMD',
        title: 'Target Market Determination',
        chunk_idx: i + 1,
        text,
        tags,
      },
    });
  }
  console.log(`✅ Seeded ${pdsParagraphs.length + tmdParagraphs.length} document chunks`);

  console.log('🎉 Seeding complete!');
}

function extractTags(text: string): string {
  const keywords = [
    'retirement', 'contribution', 'projection', 'adequacy', 'savings',
    'investment', 'option', 'fee', 'performance', 'returns', 'risk',
    'insurance', 'cover', 'protection', 'death', 'TPD',
    'engagement', 'review', 'preservation', 'milestone',
    'conservative', 'balanced', 'growth', 'volatility'
  ];
  
  const foundTags = keywords.filter(keyword => 
    text.toLowerCase().includes(keyword)
  );
  
  return foundTags.join(',');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
