const { faker } = require('@faker-js/faker');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });
const {
  sequelize, User, ProductionLine, Batch, BatchStage, DowntimeEvent,
  QCTest, NonConformance, RawMaterial, FinishedGood, StockMovement,
  Customer, Order, OrderItem, Invoice, Employee, Attendance, LeaveRequest,
  Expense, SOP, ChangeControl, AuditLog,
} = require('../models');

const NOW = new Date();
const SIX_MONTHS_AGO = new Date(NOW);
SIX_MONTHS_AGO.setMonth(SIX_MONTHS_AGO.getMonth() - 6);

function randomDate(start, end) {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
}

function randomItem(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

async function seed() {
  console.log('🌱 Starting database seed...');
  await sequelize.sync({ force: true });
  console.log('✅ Database tables created');

  // ─── USERS ──────────────────────────────────────────
  const users = await User.bulkCreate([
    { email: 'exec@sunpharma.com', password: 'demo123', firstName: 'Rajesh', lastName: 'Sharma', role: 'executive', department: 'Management' },
    { email: 'prod.mgr@sunpharma.com', password: 'demo123', firstName: 'Priya', lastName: 'Patel', role: 'production_manager', department: 'Production' },
    { email: 'qc.officer@sunpharma.com', password: 'demo123', firstName: 'Amit', lastName: 'Verma', role: 'quality_officer', department: 'Quality Control' },
    { email: 'inv.clerk@sunpharma.com', password: 'demo123', firstName: 'Sneha', lastName: 'Desai', role: 'inventory_clerk', department: 'Inventory' },
    { email: 'hr.mgr@sunpharma.com', password: 'demo123', firstName: 'Vikram', lastName: 'Singh', role: 'hr_manager', department: 'Human Resources' },
    { email: 'fin.mgr@sunpharma.com', password: 'demo123', firstName: 'Anita', lastName: 'Gupta', role: 'finance_manager', department: 'Finance' },
    { email: 'admin@sunpharma.com', password: 'demo123', firstName: 'Admin', lastName: 'User', role: 'admin', department: 'IT' },
  ], { individualHooks: true });
  console.log('✅ Users created');

  // ─── PRODUCTION LINES ─────────────────────────────
  const lineTypes = ['tablet', 'capsule', 'liquid', 'injectable', 'packaging'];
  const lines = await ProductionLine.bulkCreate([
    { name: 'Tablet Line Alpha', code: 'TL-A', type: 'tablet', capacity: 50000, status: 'active', location: 'Building A, Floor 1' },
    { name: 'Tablet Line Beta', code: 'TL-B', type: 'tablet', capacity: 40000, status: 'active', location: 'Building A, Floor 2' },
    { name: 'Capsule Line 1', code: 'CL-1', type: 'capsule', capacity: 30000, status: 'active', location: 'Building B, Floor 1' },
    { name: 'Liquid Formulation', code: 'LF-1', type: 'liquid', capacity: 10000, status: 'active', location: 'Building C' },
    { name: 'Injectable Unit', code: 'IU-1', type: 'injectable', capacity: 5000, status: 'active', location: 'Building D (Clean Room)' },
    { name: 'Packaging Line 1', code: 'PK-1', type: 'packaging', capacity: 60000, status: 'active', location: 'Building E' },
    { name: 'Packaging Line 2', code: 'PK-2', type: 'packaging', capacity: 45000, status: 'maintenance', location: 'Building E' },
  ]);
  console.log('✅ Production lines created');

  // ─── PRODUCTS ────────────────────────────────────
  const products = [
    { name: 'Azithromycin 500mg', code: 'AZI-500', category: 'tablet' },
    { name: 'Amoxicillin 250mg', code: 'AMX-250', category: 'capsule' },
    { name: 'Paracetamol 500mg', code: 'PCM-500', category: 'tablet' },
    { name: 'Ibuprofen 400mg', code: 'IBU-400', category: 'tablet' },
    { name: 'Cetirizine 10mg', code: 'CET-10', category: 'tablet' },
    { name: 'Metformin 500mg', code: 'MET-500', category: 'tablet' },
    { name: 'Omeprazole 20mg', code: 'OMP-20', category: 'capsule' },
    { name: 'Cough Syrup 100ml', code: 'CS-100', category: 'liquid' },
    { name: 'Insulin Injection', code: 'INS-10', category: 'injectable' },
    { name: 'Vitamin D3 60K', code: 'VD3-60', category: 'capsule' },
    { name: 'Atorvastatin 10mg', code: 'ATV-10', category: 'tablet' },
    { name: 'Losartan 50mg', code: 'LOS-50', category: 'tablet' },
    { name: 'Pantoprazole 40mg', code: 'PAN-40', category: 'tablet' },
    { name: 'Ciprofloxacin 500mg', code: 'CIP-500', category: 'tablet' },
    { name: 'Montelukast 10mg', code: 'MON-10', category: 'tablet' },
  ];

  // ─── FINISHED GOODS ──────────────────────────────
  const finishedGoods = await FinishedGood.bulkCreate(
    products.map(p => ({
      name: p.name, code: p.code, category: p.category,
      unit: p.category === 'liquid' ? 'bottles' : 'units',
      currentStock: faker.number.int({ min: 1000, max: 50000 }),
      reorderLevel: faker.number.int({ min: 500, max: 2000 }),
      unitPrice: faker.number.float({ min: 5, max: 200, fractionDigits: 2 }),
      sellingPrice: faker.number.float({ min: 10, max: 400, fractionDigits: 2 }),
      expiryDate: faker.date.future({ years: 2 }),
      shelfLife: randomItem([12, 18, 24, 36]),
    }))
  );
  console.log('✅ Finished goods created');

  // ─── RAW MATERIALS ───────────────────────────────
  const rmNames = [
    { name: 'Azithromycin API', cat: 'api' }, { name: 'Amoxicillin API', cat: 'api' },
    { name: 'Paracetamol API', cat: 'api' }, { name: 'Ibuprofen API', cat: 'api' },
    { name: 'Microcrystalline Cellulose', cat: 'excipient' }, { name: 'Lactose Monohydrate', cat: 'excipient' },
    { name: 'Magnesium Stearate', cat: 'excipient' }, { name: 'HPMC (Coating)', cat: 'excipient' },
    { name: 'Povidone K30', cat: 'excipient' }, { name: 'Starch (Maize)', cat: 'excipient' },
    { name: 'PVC Blister Film', cat: 'packaging' }, { name: 'Aluminium Foil', cat: 'packaging' },
    { name: 'Carton Box 100s', cat: 'packaging' }, { name: 'Purified Water', cat: 'solvent' },
    { name: 'Ethanol 96%', cat: 'solvent' }, { name: 'Isopropyl Alcohol', cat: 'solvent' },
    { name: 'Gelatin Capsule Shells', cat: 'excipient' }, { name: 'Talc Powder', cat: 'excipient' },
    { name: 'Silicon Dioxide', cat: 'excipient' }, { name: 'Titanium Dioxide', cat: 'excipient' },
  ];

  const rawMats = await RawMaterial.bulkCreate(
    rmNames.map((r, i) => ({
      name: r.name, code: `RM-${String(i + 1).padStart(3, '0')}`, category: r.cat,
      unit: r.cat === 'solvent' ? 'liters' : 'kg',
      currentStock: faker.number.float({ min: 50, max: 5000, fractionDigits: 1 }),
      reorderLevel: faker.number.float({ min: 100, max: 500, fractionDigits: 0 }),
      unitPrice: faker.number.float({ min: 50, max: 5000, fractionDigits: 2 }),
      supplier: faker.company.name(),
      expiryDate: randomItem([faker.date.future({ years: 1 }), faker.date.soon({ days: 60 }), faker.date.future({ years: 2 })]),
      lastRestocked: faker.date.recent({ days: 30 }),
    }))
  );
  console.log('✅ Raw materials created');

  // ─── BATCHES ──────────────────────────────────────
  const batchStatuses = ['completed', 'completed', 'completed', 'completed', 'in-progress', 'on-hold', 'planned'];
  const batchRecords = [];
  for (let i = 0; i < 80; i++) {
    const product = randomItem(products);
    const line = randomItem(lines.filter(l => l.type !== 'packaging'));
    const startDate = randomDate(SIX_MONTHS_AGO, NOW);
    const status = randomItem(batchStatuses);
    const planned = faker.number.int({ min: 5000, max: 50000 });
    const yieldPct = status === 'completed' ? faker.number.float({ min: 85, max: 99.5, fractionDigits: 1 }) : null;
    const actual = status === 'completed' ? Math.round(planned * yieldPct / 100) : (status === 'in-progress' ? Math.round(planned * faker.number.float({ min: 0.1, max: 0.7 })) : 0);
    const endDate = status === 'completed' ? new Date(startDate.getTime() + faker.number.int({ min: 2, max: 7 }) * 86400000) : null;

    batchRecords.push({
      batchNumber: `B${startDate.getFullYear()}${String(startDate.getMonth() + 1).padStart(2, '0')}-${String(i + 1).padStart(3, '0')}`,
      productName: product.name, productCode: product.code,
      productionLineId: line.id, status, plannedQuantity: planned, actualQuantity: actual,
      unit: product.category === 'liquid' ? 'bottles' : 'units',
      startDate: status !== 'planned' ? startDate : null,
      endDate, plannedStartDate: startDate,
      plannedEndDate: new Date(startDate.getTime() + 5 * 86400000),
      priority: randomItem(['low', 'medium', 'medium', 'high', 'critical']),
      yield: yieldPct,
      notes: status === 'on-hold' ? 'Awaiting raw material delivery' : null,
    });
  }
  const batches = await Batch.bulkCreate(batchRecords);
  console.log(`✅ ${batches.length} batches created`);

  // ─── BATCH STAGES ────────────────────────────────
  const stageNames = ['Dispensing', 'Granulation', 'Compression/Filling', 'Coating/Labeling', 'Packaging'];
  const stageRecords = [];
  for (const batch of batches) {
    for (let s = 0; s < stageNames.length; s++) {
      let stageStatus = 'pending';
      if (batch.status === 'completed') stageStatus = 'completed';
      else if (batch.status === 'in-progress') stageStatus = s < 3 ? 'completed' : (s === 3 ? 'in-progress' : 'pending');
      stageRecords.push({ batchId: batch.id, stageName: stageNames[s], stageOrder: s + 1, status: stageStatus });
    }
  }
  await BatchStage.bulkCreate(stageRecords);
  console.log('✅ Batch stages created');

  // ─── DOWNTIME EVENTS ─────────────────────────────
  const dtReasons = ['maintenance', 'breakdown', 'changeover', 'material_shortage', 'quality_issue', 'planned'];
  const downtimeRecords = [];
  for (let i = 0; i < 60; i++) {
    const line = randomItem(lines);
    const start = randomDate(SIX_MONTHS_AGO, NOW);
    const dur = faker.number.int({ min: 15, max: 480 });
    downtimeRecords.push({
      productionLineId: line.id,
      reason: randomItem(dtReasons),
      description: faker.lorem.sentence(),
      startTime: start,
      endTime: new Date(start.getTime() + dur * 60000),
      durationMinutes: dur,
      resolved: Math.random() > 0.1,
    });
  }
  await DowntimeEvent.bulkCreate(downtimeRecords);
  console.log('✅ Downtime events created');

  // ─── QC TESTS ────────────────────────────────────
  const testTypes = ['raw_material', 'in_process', 'finished_product', 'stability'];
  const testNames = ['Dissolution', 'Assay', 'Content Uniformity', 'Hardness', 'Friability', 'Disintegration', 'Weight Variation', 'Microbial Limit', 'Heavy Metals', 'Moisture Content', 'pH Test', 'Viscosity', 'Sterility', 'Endotoxin'];
  const qcRecords = [];
  for (let i = 0; i < 250; i++) {
    const batch = randomItem(batches);
    const testDate = randomDate(SIX_MONTHS_AGO, NOW);
    const statusRoll = Math.random();
    const status = statusRoll < 0.75 ? 'passed' : (statusRoll < 0.88 ? 'failed' : (statusRoll < 0.95 ? 'pending' : 'in-progress'));
    qcRecords.push({
      testNumber: `QC-${String(i + 1).padStart(4, '0')}`,
      batchId: batch.id,
      testType: randomItem(testTypes),
      testName: randomItem(testNames),
      parameter: faker.lorem.word(),
      specification: `${faker.number.int({ min: 90, max: 100 })}–${faker.number.int({ min: 100, max: 110 })}%`,
      result: status === 'passed' ? 'Within specification' : (status === 'failed' ? 'Out of specification' : null),
      numericalResult: status !== 'pending' ? faker.number.float({ min: 88, max: 110, fractionDigits: 2 }) : null,
      unit: '%',
      status,
      testedBy: status !== 'pending' ? faker.person.fullName() : null,
      testedDate: status !== 'pending' ? testDate : null,
      reviewedBy: status === 'passed' || status === 'failed' ? faker.person.fullName() : null,
      reviewedDate: status === 'passed' || status === 'failed' ? new Date(testDate.getTime() + 86400000) : null,
      dueDate: new Date(testDate.getTime() + faker.number.int({ min: 1, max: 7 }) * 86400000),
    });
  }
  await QCTest.bulkCreate(qcRecords);
  console.log('✅ QC tests created');

  // ─── NON-CONFORMANCES ────────────────────────────
  const ncRecords = [];
  for (let i = 0; i < 15; i++) {
    const batch = randomItem(batches);
    ncRecords.push({
      ncNumber: `NC-${String(i + 1).padStart(3, '0')}`,
      batchId: batch.id,
      type: randomItem(['deviation', 'oos', 'complaint', 'capa']),
      severity: randomItem(['minor', 'major', 'critical']),
      description: faker.lorem.paragraph(),
      rootCause: Math.random() > 0.3 ? faker.lorem.sentence() : null,
      correctiveAction: Math.random() > 0.4 ? faker.lorem.sentence() : null,
      status: randomItem(['open', 'investigating', 'resolved', 'closed']),
      assignedTo: faker.person.fullName(),
      dueDate: faker.date.future({ years: 0.25 }),
    });
  }
  await NonConformance.bulkCreate(ncRecords);
  console.log('✅ Non-conformances created');

  // ─── STOCK MOVEMENTS ─────────────────────────────
  const movRecords = [];
  for (let i = 0; i < 300; i++) {
    const isRM = Math.random() > 0.4;
    movRecords.push({
      itemType: isRM ? 'raw_material' : 'finished_good',
      itemId: isRM ? randomItem(rawMats).id : randomItem(finishedGoods).id,
      movementType: randomItem(['inward', 'inward', 'outward', 'outward', 'adjustment']),
      quantity: faker.number.float({ min: 10, max: 5000, fractionDigits: 0 }),
      unit: isRM ? 'kg' : 'units',
      referenceNumber: `SM-${String(i + 1).padStart(4, '0')}`,
      performedBy: faker.person.fullName(),
      movementDate: randomDate(SIX_MONTHS_AGO, NOW),
      warehouse: isRM ? 'Main Warehouse' : 'Finished Goods Warehouse',
    });
  }
  await StockMovement.bulkCreate(movRecords);
  console.log('✅ Stock movements created');

  // ─── CUSTOMERS ────────────────────────────────────
  const regions = ['North India', 'South India', 'West India', 'East India', 'Central India', 'Export - US', 'Export - EU', 'Export - Africa'];
  const custTypes = ['hospital', 'distributor', 'pharmacy', 'government', 'export'];
  const custRecords = [];
  for (let i = 0; i < 25; i++) {
    custRecords.push({
      name: faker.company.name() + (i < 5 ? ' Hospital' : (i < 12 ? ' Pharma Distributors' : ' Medical Store')),
      code: `C-${String(i + 1).padStart(3, '0')}`,
      type: randomItem(custTypes),
      region: randomItem(regions),
      city: faker.location.city(),
      contactPerson: faker.person.fullName(),
      email: faker.internet.email(),
      phone: faker.phone.number(),
      creditLimit: faker.number.int({ min: 50000, max: 5000000 }),
    });
  }
  const customers = await Customer.bulkCreate(custRecords);
  console.log('✅ Customers created');

  // ─── ORDERS & INVOICES ────────────────────────────
  const orderStatuses = ['delivered', 'delivered', 'delivered', 'shipped', 'processing', 'confirmed', 'pending'];
  const orderRecords = [];
  for (let i = 0; i < 320; i++) {
    const customer = randomItem(customers);
    const orderDate = randomDate(SIX_MONTHS_AGO, NOW);
    const status = randomItem(orderStatuses);
    const itemCount = faker.number.int({ min: 1, max: 5 });
    let total = 0;
    const items = [];
    for (let j = 0; j < itemCount; j++) {
      const fg = randomItem(finishedGoods);
      const qty = faker.number.int({ min: 50, max: 5000 });
      const price = fg.sellingPrice;
      const lineTotal = qty * price;
      total += lineTotal;
      items.push({ finishedGoodId: fg.id, quantity: qty, unitPrice: price, totalPrice: lineTotal });
    }
    const discount = Math.round(total * faker.number.float({ min: 0, max: 0.1 }));
    const tax = Math.round((total - discount) * 0.18);
    const net = total - discount + tax;
    orderRecords.push({
      order: {
        orderNumber: `ORD-${String(i + 1).padStart(4, '0')}`,
        customerId: customer.id,
        status,
        orderDate,
        expectedDelivery: new Date(orderDate.getTime() + faker.number.int({ min: 3, max: 14 }) * 86400000),
        actualDelivery: status === 'delivered' ? new Date(orderDate.getTime() + faker.number.int({ min: 3, max: 10 }) * 86400000) : null,
        totalAmount: Math.round(total),
        discount: Math.round(discount),
        tax,
        netAmount: Math.round(net),
        paymentStatus: status === 'delivered' ? randomItem(['paid', 'paid', 'partial']) : 'unpaid',
      },
      items,
      customer,
    });
  }

  for (const rec of orderRecords) {
    const order = await Order.create(rec.order);
    await OrderItem.bulkCreate(rec.items.map(it => ({ ...it, orderId: order.id })));
    if (['delivered', 'shipped'].includes(rec.order.status)) {
      await Invoice.create({
        invoiceNumber: `INV-${order.orderNumber.split('-')[1]}`,
        orderId: order.id,
        customerId: rec.customer.id,
        invoiceDate: rec.order.orderDate,
        dueDate: new Date(new Date(rec.order.orderDate).getTime() + 30 * 86400000),
        amount: rec.order.totalAmount,
        tax: rec.order.tax,
        totalAmount: rec.order.netAmount,
        status: rec.order.paymentStatus === 'paid' ? 'paid' : (rec.order.status === 'delivered' ? 'sent' : 'draft'),
        paidDate: rec.order.paymentStatus === 'paid' ? new Date(new Date(rec.order.orderDate).getTime() + faker.number.int({ min: 5, max: 30 }) * 86400000) : null,
        paidAmount: rec.order.paymentStatus === 'paid' ? rec.order.netAmount : (rec.order.paymentStatus === 'partial' ? Math.round(rec.order.netAmount * 0.5) : 0),
      });
    }
  }
  console.log('✅ Orders & invoices created');

  // ─── EMPLOYEES ────────────────────────────────────
  const departments = ['production', 'quality', 'inventory', 'sales', 'hr', 'finance', 'it', 'admin', 'regulatory'];
  const designations = ['Manager', 'Senior Executive', 'Executive', 'Analyst', 'Technician', 'Operator', 'Supervisor', 'Officer'];
  const empRecords = [];
  for (let i = 0; i < 55; i++) {
    empRecords.push({
      employeeId: `EMP-${String(i + 1).padStart(3, '0')}`,
      firstName: faker.person.firstName(),
      lastName: faker.person.lastName(),
      email: faker.internet.email(),
      phone: faker.phone.number(),
      department: randomItem(departments),
      designation: randomItem(designations),
      joinDate: faker.date.past({ years: 5 }),
      status: Math.random() > 0.05 ? 'active' : 'on_leave',
      salary: faker.number.int({ min: 25000, max: 150000 }),
    });
  }
  const employees = await Employee.bulkCreate(empRecords);
  console.log('✅ Employees created');

  // ─── ATTENDANCE ───────────────────────────────────
  const attRecords = [];
  const today = new Date();
  for (const emp of employees) {
    let d = new Date(SIX_MONTHS_AGO);
    while (d <= today) {
      const day = d.getDay();
      let status = 'present';
      if (day === 0) status = 'weekend';
      else if (day === 6) status = Math.random() > 0.5 ? 'weekend' : 'present';
      else {
        const roll = Math.random();
        if (roll < 0.03) status = 'absent';
        else if (roll < 0.05) status = 'on_leave';
        else if (roll < 0.07) status = 'half_day';
        else status = 'present';
      }
      attRecords.push({
        employeeId: emp.id,
        date: d.toISOString().slice(0, 10),
        status,
        checkIn: status === 'present' || status === 'half_day' ? '09:00' : null,
        checkOut: status === 'present' ? '18:00' : (status === 'half_day' ? '13:00' : null),
        hoursWorked: status === 'present' ? 8 + Math.random() : (status === 'half_day' ? 4 : 0),
      });
      d = new Date(d.getTime() + 86400000);
    }
  }
  // Insert in chunks
  const chunkSize = 500;
  for (let i = 0; i < attRecords.length; i += chunkSize) {
    await Attendance.bulkCreate(attRecords.slice(i, i + chunkSize));
  }
  console.log(`✅ ${attRecords.length} attendance records created`);

  // ─── LEAVE REQUESTS ───────────────────────────────
  const leaveTypes = ['sick', 'casual', 'earned', 'unpaid'];
  const leaveRecords = [];
  for (let i = 0; i < 80; i++) {
    const emp = randomItem(employees);
    const startDate = randomDate(SIX_MONTHS_AGO, NOW);
    const days = faker.number.int({ min: 1, max: 5 });
    leaveRecords.push({
      employeeId: emp.id,
      leaveType: randomItem(leaveTypes),
      startDate: startDate.toISOString().slice(0, 10),
      endDate: new Date(startDate.getTime() + days * 86400000).toISOString().slice(0, 10),
      days,
      reason: faker.lorem.sentence(),
      status: randomItem(['approved', 'approved', 'approved', 'pending', 'rejected']),
    });
  }
  await LeaveRequest.bulkCreate(leaveRecords);
  console.log('✅ Leave requests created');

  // ─── EXPENSES ─────────────────────────────────────
  const expCategories = ['raw_materials', 'labor', 'utilities', 'maintenance', 'logistics', 'marketing', 'admin'];
  const expRecords = [];
  for (let i = 0; i < 180; i++) {
    expRecords.push({
      category: randomItem(expCategories),
      description: faker.commerce.productDescription().slice(0, 100),
      amount: faker.number.float({ min: 5000, max: 500000, fractionDigits: 0 }),
      date: randomDate(SIX_MONTHS_AGO, NOW).toISOString().slice(0, 10),
      department: randomItem(departments),
      status: randomItem(['approved', 'approved', 'paid', 'pending']),
      vendor: faker.company.name(),
      referenceNumber: `EXP-${String(i + 1).padStart(4, '0')}`,
    });
  }
  await Expense.bulkCreate(expRecords);
  console.log('✅ Expenses created');

  // ─── SOPs ─────────────────────────────────────────
  const sopTitles = [
    'Batch Manufacturing Record', 'Cleaning Validation', 'Equipment Qualification',
    'Environmental Monitoring', 'Deviation Handling', 'Change Control Process',
    'Raw Material Sampling', 'HPLC Testing Procedure', 'Packaging Operations',
    'Warehouse Management', 'Recall Procedure', 'Training Management',
  ];
  const sopRecords = [];
  for (let i = 0; i < sopTitles.length; i++) {
    const effective = faker.date.past({ years: 2 });
    sopRecords.push({
      documentNumber: `SOP-${String(i + 1).padStart(3, '0')}`,
      title: sopTitles[i],
      department: randomItem(departments),
      version: `${faker.number.int({ min: 1, max: 3 })}.${faker.number.int({ min: 0, max: 5 })}`,
      status: i < 9 ? 'active' : randomItem(['under_review', 'draft']),
      effectiveDate: effective,
      reviewDate: new Date(effective.getTime() + 365 * 86400000),
      expiryDate: new Date(effective.getTime() + (i < 3 ? 180 : 730) * 86400000),
      author: faker.person.fullName(),
      approvedBy: faker.person.fullName(),
      description: faker.lorem.paragraph(),
    });
  }
  const sops = await SOP.bulkCreate(sopRecords);
  console.log('✅ SOPs created');

  // ─── CHANGE CONTROLS ──────────────────────────────
  const ccRecords = [];
  for (let i = 0; i < 8; i++) {
    ccRecords.push({
      changeNumber: `CC-${String(i + 1).padStart(3, '0')}`,
      title: faker.lorem.sentence({ min: 3, max: 6 }),
      type: randomItem(['minor', 'major', 'critical']),
      department: randomItem(departments),
      description: faker.lorem.paragraph(),
      justification: faker.lorem.sentence(),
      status: randomItem(['initiated', 'under_review', 'approved', 'implemented', 'closed']),
      requestedBy: faker.person.fullName(),
      requestedDate: randomDate(SIX_MONTHS_AGO, NOW),
      relatedSopId: randomItem(sops).id,
    });
  }
  await ChangeControl.bulkCreate(ccRecords);
  console.log('✅ Change controls created');

  // ─── AUDIT LOGS ───────────────────────────────────
  const auditActions = ['CREATE', 'UPDATE', 'DELETE', 'VIEW', 'LOGIN', 'EXPORT', 'APPROVE'];
  const auditEntities = ['Batch', 'QCTest', 'Order', 'Invoice', 'Employee', 'SOP', 'StockMovement'];
  const auditRecords = [];
  for (let i = 0; i < 200; i++) {
    auditRecords.push({
      userId: randomItem(users).id,
      action: randomItem(auditActions),
      entity: randomItem(auditEntities),
      entityId: faker.number.int({ min: 1, max: 100 }),
      timestamp: randomDate(SIX_MONTHS_AGO, NOW),
      ipAddress: faker.internet.ip(),
    });
  }
  await AuditLog.bulkCreate(auditRecords);
  console.log('✅ Audit logs created');

  console.log('\n🎉 Database seeded successfully!');
  console.log('───────────────────────────────');
  console.log('Demo accounts:');
  console.log('  Executive:    exec@sunpharma.com / demo123');
  console.log('  Prod Manager: prod.mgr@sunpharma.com / demo123');
  console.log('  QC Officer:   qc.officer@sunpharma.com / demo123');
  console.log('  Inv Clerk:    inv.clerk@sunpharma.com / demo123');
  console.log('  HR Manager:   hr.mgr@sunpharma.com / demo123');
  console.log('  Finance Mgr:  fin.mgr@sunpharma.com / demo123');
  console.log('───────────────────────────────');
  process.exit(0);
}

seed().catch(err => {
  console.error('❌ Seed failed:', err);
  process.exit(1);
});
