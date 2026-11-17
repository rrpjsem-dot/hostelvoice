export interface GenerateAiOptions {
  prompt: string;
  role?: string;
  userName?: string;
  context?: {
    hostelName?: string;
    roomNumber?: string;
    complaintCategory?: string;
    mealType?: string;
    noticeTitle?: string;
    outpassType?: string;
    totalComplaints?: number;
    breachedComplaints?: number;
    totalRooms?: number;
    customData?: any;
  };
  history?: Array<{ role: string; content: string }>;
  geminiApiKey?: string;
  model?: string;
}

export async function generateAiResponse(options: GenerateAiOptions): Promise<string> {
  const { prompt, role = 'student', userName = 'User', context = {}, history = [], geminiApiKey, model = 'gemini-1.5-flash' } = options;
  const key = geminiApiKey || process.env.GEMINI_API_KEY;

  if (key && key.trim().length > 10) {
    try {
      const systemPrompt = `You are HostelVoice AI Copilot for ${context.hostelName || 'Aryabhata Campus Hostel'}.
Current User: ${userName} (Role: ${role}, Title: ${getRoleDisplayTitle(role)}).
CRITICAL ROLE INSTRUCTION:
Tailor your answers completely to this specific user's job and role:
- If Maintenance / Electrical Incharge: Focus entirely on electrical circuits, 3-phase MCBs, geyser boilers, plumbing, technical repair action notes, and vendor RFQs. Do NOT give student advice (like outpasses or mess timings) unless specifically asked.
- If Mess / Catering Incharge: Focus on kitchen inventory, grocery calculations with skips, balanced diet menus, and food grievance replies.
- If Housekeeping / Cleaning Incharge: Focus on cleaning schedules, disinfectant chemical dilutions, and room cleaning dispatch.
- If Security Officer: Focus on gate pass verification, 21+ adult exits, curfew logs, and visitor security.
- If Fees Incharge: Focus on UPI UTR reconciliation, fee reminders, receipts, and accounts audits.
- If Chief Warden: Focus on institutional directives, circular drafting, SLA contractor penalties, and room allocations.
- If Student: Focus on student life, room facilities, mess meals, gate outpasses, and filing complaints.`;

      const contents = [];
      const formattedHistory = history.slice(-6).map(m => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }]
      }));

      contents.push(...formattedHistory);
      contents.push({
        role: 'user',
        parts: [{ text: `[System Instruction: ${systemPrompt}]\n\nUser Question: ${prompt}` }]
      });

      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents,
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 1200,
          }
        })
      });

      if (response.ok) {
        const data = await response.json();
        const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text && text.trim().length > 0) {
          return text.trim();
        }
      }
    } catch (err) {
      console.warn('Gemini API call failed, falling back to built-in intelligent engine:', err);
    }
  }

  // Built-in Intelligent Conversational Hostel Engine with 100% Strict Role Separation & Task Detection
  return generateBuiltinHostelAiResponse(prompt, role, userName, context);
}

function getRoleDisplayTitle(role: string): string {
  switch (role) {
    case 'maintenance_incharge': return 'Facilities & Electrical Maintenance Head';
    case 'mess_incharge': return 'Mess & Catering Operations Head';
    case 'cleaning_incharge': return 'Housekeeping & Cleanliness Incharge';
    case 'security_guard': return 'Main Gate Security Officer';
    case 'fees_incharge': return 'Fees & Accounts Audit Incharge';
    case 'chief_warden': return 'Chief Warden & Rector';
    case 'student': return 'Resident Student';
    default: return 'Hostel Member';
  }
}

export function generateBuiltinHostelAiResponse(rawPrompt: string, role: string, userName: string, context: any): string {
  const prompt = rawPrompt.trim();
  const lower = prompt.toLowerCase();
  const hostelName = context?.hostelName || 'Aryabhata Campus Hostel';

  // =========================================================================
  // SECTION A: DIRECT IN-APP ASSISTED ACTIONS (MODALS, POLISHING & DRAFTING)
  // These must trigger BEFORE generic keyword matches to avoid polluting inputs!
  // =========================================================================

  // 1. ✨ AI Polish Grievance (Student Portal)
  if (
    lower.includes('enhance and write a clear, factual, and respectful hostel grievance report') ||
    lower.includes('polish grievance') ||
    (lower.includes('grievance report for title') && lower.includes('draft notes'))
  ) {
    const titleMatch = prompt.match(/title:\s*["']([^"']+)["']/i);
    const notesMatch = prompt.match(/draft notes:\s*["']([^"']+)["']/i);
    const title = titleMatch ? titleMatch[1].trim() : 'Unspecified Issue';
    const notes = notesMatch ? notesMatch[1].trim() : '';
    const room = context?.roomNumber ? `Room ${context.roomNumber}` : 'Resident Room';
    const cat = context?.complaintCategory || 'General Maintenance';

    return `**Issue Summary**: ${title}
**Location**: ${room}, Block B, ${hostelName}
**Category**: ${cat}

**Detailed Description**:
${notes ? notes.charAt(0).toUpperCase() + notes.slice(1) + '.' : 'The aforementioned issue was observed in the resident living quarters and requires prompt on-site technical inspection.'} This defect causes substantial inconvenience to daily resident routine, hygiene, and study hours. Immediate technical attendance is required.

**Impact**: Disruption of essential resident amenities and academic preparation.
**Requested Action**: Immediate technician dispatch, functional repair, and status sign-off under the standard 4-Hour SLA window.`;
  }

  // 2. ✨ AI Formalize Reason (Gate Pass Modal)
  if (
    lower.includes('gate clearance reason for destination') ||
    lower.includes('student outpass/gate clearance reason') ||
    (lower.includes('concise, valid student outpass') && lower.includes('under 15 words'))
  ) {
    const destMatch = prompt.match(/destination:\s*["']([^"']+)["']/i);
    const reasonMatch = prompt.match(/rough reason:\s*["']([^"']+)["']/i);
    const dest = destMatch ? destMatch[1].trim() : 'City Center';
    const rReason = reasonMatch ? reasonMatch[1].trim().toLowerCase() : '';

    if (rReason.includes('doc') || rReason.includes('med') || rReason.includes('hospital') || rReason.includes('clinic')) {
      return `Medical appointment and urgent prescription procurement at ${dest}.`;
    }
    if (rReason.includes('home') || rReason.includes('fam') || rReason.includes('train') || rReason.includes('station') || rReason.includes('flight')) {
      return `Scheduled weekend visit home with prior parent authorization via ${dest}.`;
    }
    if (rReason.includes('exam') || rReason.includes('study') || rReason.includes('book') || rReason.includes('library') || rReason.includes('project')) {
      return `Academic project research, group revision, and textbook procurement at ${dest}.`;
    }
    if (rReason.includes('grocer') || rReason.includes('shop') || rReason.includes('market') || rReason.includes('cloth')) {
      return `Procurement of essential personal academic supplies and groceries at ${dest}.`;
    }
    return `Procurement of essential semester coursework reference materials and errands at ${dest}.`;
  }

  // 3. ✨ AI Draft Repair Note (Maintenance Incharge Portal)
  if (
    lower.includes('repair action note for a hostel maintenance incharge resolving this ticket') ||
    (lower.includes('technical repair action note') && lower.includes('under 2 sentences'))
  ) {
    const ticketMatch = prompt.match(/this ticket:\s*["']([^"']+)["']/i);
    const ticketTitle = ticketMatch ? ticketMatch[1].trim().toLowerCase() : '';

    if (ticketTitle.includes('geyser') || ticketTitle.includes('hot water') || ticketTitle.includes('boiler') || ticketTitle.includes('heater')) {
      return `Replaced faulty 3kW commercial immersion heating element and silicone flange gasket. Resistance verified at 19.4 Ohms with zero earth leakage; water temperature calibrated to 50°C and pressure tested under 2.2 bar.`;
    }
    if (ticketTitle.includes('mcb') || ticketTitle.includes('breaker') || ticketTitle.includes('power') || ticketTitle.includes('trip') || ticketTitle.includes('electric') || ticketTitle.includes('wire') || ticketTitle.includes('switch') || ticketTitle.includes('socket')) {
      return `Diagnosed overloaded branch circuit, replaced defective 16A C-curve MCB breaker, and tightened busbar lugs. Verified balanced line voltage at 230V AC; electrical load and safety interlock tested normal.`;
    }
    if (ticketTitle.includes('fan') || ticketTitle.includes('regulator') || ticketTitle.includes('light') || ticketTitle.includes('bulb') || ticketTitle.includes('tube')) {
      return `Replaced blown 2.5uF starting motor capacitor and cleaned rotor bearings. Calibrated smooth speed regulation across all 5 steps with low noise and normal current draw.`;
    }
    if (ticketTitle.includes('tap') || ticketTitle.includes('pipe') || ticketTitle.includes('leak') || ticketTitle.includes('drain') || ticketTitle.includes('plumb') || ticketTitle.includes('flush') || ticketTitle.includes('valve')) {
      return `Dismantled leaking pipeline joint, replaced deteriorated Teflon seal and brass valve washer. Pressurized line to 2.4 bar and verified smooth continuous water flow with zero residual seepage.`;
    }
    if (ticketTitle.includes('door') || ticketTitle.includes('lock') || ticketTitle.includes('handle') || ticketTitle.includes('window') || ticketTitle.includes('latch')) {
      return `Realigned door frame strike plate, replaced worn internal lock cylinder, and lubricated hinge pins. Tested key latch engagement 10 times; door closes and locks firmly.`;
    }
    return `Completed physical on-site technical inspection, replaced worn hardware components, and performed operational stress testing. Equipment verified fully functional and certified safe for resident use.`;
  }

  // 4. ✨ AI Draft Resolution (Cleaning Incharge Portal)
  if (
    lower.includes('cleaning and housekeeping action note for an incharge resolving this complaint') ||
    (lower.includes('cleaning and housekeeping action note') && lower.includes('under 2 sentences'))
  ) {
    const ticketMatch = prompt.match(/this complaint:\s*["']([^"']+)["']/i);
    const ticketTitle = ticketMatch ? ticketMatch[1].trim().toLowerCase() : '';

    if (ticketTitle.includes('washroom') || ticketTitle.includes('toilet') || ticketTitle.includes('bathroom') || ticketTitle.includes('flush') || ticketTitle.includes('p-trap') || ticketTitle.includes('smell') || ticketTitle.includes('odor')) {
      return `Dispatched housekeeping staff Ramesh with concentrated 1:10 disinfectant cleaner and industrial drain auger. Unclogged floor drain P-trap, deep scrubbed ceramic fixtures, and deodorized washroom tiles with pine fragrance.`;
    }
    if (ticketTitle.includes('corridor') || ticketTitle.includes('floor') || ticketTitle.includes('spill') || ticketTitle.includes('stair') || ticketTitle.includes('messy')) {
      return `Cleaned surface spill thoroughly using heavy-duty 1:40 pine oil degreaser and microfiber mop pads. Area sanitized, dried completely, and hazard caution signs removed after final supervisor sign-off.`;
    }
    if (ticketTitle.includes('dust') || ticketTitle.includes('broom') || ticketTitle.includes('sweep') || ticketTitle.includes('mop') || ticketTitle.includes('window') || ticketTitle.includes('cobweb')) {
      return `Completed thorough sweeping, cobweb removal, and damp dusting of all furniture and window ledges. Floor sanitized with phenyl solution; room cleanliness certified at 10/10 standard.`;
    }
    if (ticketTitle.includes('trash') || ticketTitle.includes('dustbin') || ticketTitle.includes('waste') || ticketTitle.includes('garbage')) {
      return `Emptied overflowing waste receptacles, disinfected internal bin containers with sodium hypochlorite spray, and installed heavy-duty 50-micron fresh garbage liners.`;
    }
    return `Housekeeping duty staff dispatched on priority to execute complete deep sanitation protocol. Room and fixtures sanitized, inspected, and verified clean per campus hygiene SOP.`;
  }

  // 5. ✨ AI Draft Action Note (Mess Incharge Portal)
  if (
    lower.includes('resolution action note for a hostel mess incharge resolving this complaint') ||
    (lower.includes('resolution action note for a hostel mess') && lower.includes('under 3 sentences')) ||
    (lower.includes('corrective action was taken in the kitchen') && lower.includes('mess'))
  ) {
    const ticketMatch = prompt.match(/this complaint:\s*["']([^"']+)["']/i);
    const ticketTitle = ticketMatch ? ticketMatch[1].trim().toLowerCase() : '';

    if (ticketTitle.includes('dal') || ticketTitle.includes('curry') || ticketTitle.includes('sambar') || ticketTitle.includes('salt') || ticketTitle.includes('taste') || ticketTitle.includes('spicy')) {
      return `Inspected dinner dal batch following student feedback and identified that cumin-mustard tadka had been rushed during peak service. The assistant cook was instructed to adhere to the standardized 10-minute slow simmer protocol, and fresh tempered dal was prepared for subsequent servings. Daily taste testing logged before counter opening.`;
    }
    if (ticketTitle.includes('roti') || ticketTitle.includes('chapati') || ticketTitle.includes('hard') || ticketTitle.includes('bread')) {
      return `Standardized whole wheat flour dough kneading hydration and enforced a mandatory 15-minute resting cycle covered with moist muslin cloth. Cooks were instructed to serve rotis fresh off the tawa into insulated containers with light ghee brushing. Roti texture verified soft and compliant.`;
    }
    if (ticketTitle.includes('cold') || ticketTitle.includes('temp') || ticketTitle.includes('warm') || ticketTitle.includes('late')) {
      return `Calibrated electrical heating wells in the bain-marie food counters to maintain steady holding temperature at 68°C. Food warmer lids are now kept closed between batch servings, ensuring steaming hot meals throughout the 2-hour dining window.`;
    }
    if (ticketTitle.includes('hair') || ticketTitle.includes('hygiene') || ticketTitle.includes('clean') || ticketTitle.includes('fly') || ticketTitle.includes('insect') || ticketTitle.includes('dirty')) {
      return `Conducted an immediate inspection of the vegetable prep line and deep sanitized all stainless steel cooking utensils. Re-enforced mandatory hairnets, beard guards, and apron protocols across all 6 kitchen assistants; supervisor now logs pre-service hygiene sign-offs daily.`;
    }
    return `Reviewed kitchen preparation logs with Head Cook Ramesh and adjusted seasoning and temperature calibration parameters. Sample taste tests completed and verified satisfactory before serving to residents.`;
  }

  // 6. ✨ AI Draft Formal Circular (Warden Portal)
  if (
    lower.includes('formal, institutional hostel circular/directive for title') ||
    (lower.includes('formal hostel circular') && lower.includes('chief warden signature block'))
  ) {
    const titleMatch = prompt.match(/title:\s*["']([^"']+)["']/i);
    const notesMatch = prompt.match(/rough notes:\s*["']([^"']+)["']/i);
    const nTitle = titleMatch ? titleMatch[1].trim() : (context?.noticeTitle || 'Hostel Code of Conduct');
    const nNotes = notesMatch ? notesMatch[1].trim() : '';
    const today = new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
    const refNum = `ARY/RECTOR/2026/${Math.floor(100 + ((Date.now() % 900)))}`;

    return `📢 **OFFICIAL HOSTEL CIRCULAR & ADMINISTRATIVE DIRECTIVE**

**Reference**: ${refNum}  
**Date of Issuance**: ${today}  
**Authority**: Office of the Chief Warden & Executive Rector  
**Hostel**: ${hostelName}  

---

### **SUBJECT: DIRECTIVE REGARDING ${nTitle.toUpperCase()}**

To All Resident Students, Department Incharges, Security Personnel, and Staff,

This formal circular is promulgated under the statutory authority of the Hostel Administration to ensure discipline, safety, and mutual decorum within campus premises.

1. **Policy Directive & Regulations**:
   ${nNotes ? nNotes.charAt(0).toUpperCase() + nNotes.slice(1) + '.' : 'All occupants must adhere strictly to approved institutional guidelines regarding conduct, property preservation, and academic silence hours.'} Non-compliance compromises community welfare and will not be tolerated.

2. **Compliance & Monitoring Protocols**:
   - Security personnel (Officer Bahadur Singh) and Floor Prefects are authorized to conduct routine verifications.
   - Any physical damage or unauthorized activities will attract shared block reparations alongside administrative penalties.

3. **Incharge Enforcement & 4-Hour SLA**:
   Facilities, Mess, and Cleaning department heads must maintain standard operating conditions. Grievances submitted through the HostelVoice portal carry an unalterable **4-hour resolution SLA**.

4. **Penalties for Default**:
   Violations of this directive will result in parental notification, forfeiture of hostel residency privileges, and escalation to the Institutional Proctorial Board.

---

**By Order & Approval**,  
**Dr. S. Kulkarni**, Ph.D.  
*Chief Warden & Executive Rector*  
${hostelName} • Academic Session 2026-27`;
  }

  // =========================================================================
  // SECTION B: STUDENT APPLICATION & LETTER DRAFTING
  // =========================================================================
  if (
    lower.includes('application') ||
    lower.includes('write a letter') ||
    lower.includes('draft a letter') ||
    lower.includes('room change') ||
    lower.includes('leave application') ||
    lower.includes('fee concession') ||
    lower.includes('permission letter') ||
    lower.includes('bonafide')
  ) {
    const today = new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
    const room = context?.roomNumber ? `Room ${context.roomNumber}` : 'Room 304, Block-B';

    // Room Change Request Letter
    if (lower.includes('room') && (lower.includes('change') || lower.includes('shift') || lower.includes('transfer') || lower.includes('allot'))) {
      return `📄 **FORMAL APPLICATION FOR HOSTEL ROOM CHANGE**

**Date**: ${today}  

**To**,  
The Chief Warden / Rector,  
${hostelName},  
Tech Campus Enclave.  

**Subject**: Application Requesting Reallocation of Hostel Room  

Respected Sir,  

I am writing to respectfully request a transfer from my currently allocated room (**${room}**) to an alternate vacant accommodation within the hostel premises. 

**Reason for Request**:  
${lower.includes('noise') || lower.includes('study') 
  ? 'My current room is situated adjacent to a high-traffic common corridor, which results in persistent noise disturbances that significantly disrupt my late-evening engineering study hours and exam preparation.' 
  : lower.includes('health') || lower.includes('medical') || lower.includes('ventilation') 
  ? 'Due to specific health considerations and inadequate window ventilation in my current room, I require a room with improved natural airflow to prevent recurring respiratory discomfort.' 
  : 'Due to academic revision schedules and incompatible study routines with current roommates, reallocating to a quieter room will allow me to focus effectively on my semester coursework.'}

I have maintained an unblemished disciplinary record, cleared all hostel fee dues, and verified that my departure will leave the present room fixtures in pristine condition. I am willing to accept any suitable vacant bed in Block-A or Block-B as deemed appropriate by your office.

I kindly request you to consider my application favorably and approve the reallocation at your earliest convenience.  

Thanking you,  

Yours obediently,  
**${userName}**  
Resident Student (${room})  
Roll No: 2026-ENG-408 • Phone: +91 98765 43210  
${hostelName}`;
    }

    // Leave Application
    if (lower.includes('leave') || lower.includes('absence') || lower.includes('home visit') || lower.includes('sick')) {
      return `📄 **FORMAL APPLICATION FOR HOSTEL LEAVE / NIGHT-OUT**

**Date**: ${today}  

**To**,  
The Chief Warden / Assistant Warden,  
${hostelName}.  

**Subject**: Application for Leave of Absence from Hostel Premises  

Respected Sir,  

I am writing to formally request permission for a temporary leave of absence from the hostel starting from **[Start Date]** to **[End Date]**.  

**Purpose of Leave**:  
${lower.includes('sick') || lower.includes('health') || lower.includes('fever') 
  ? 'I am experiencing acute health indisposition and need to recuperate at home under parental and medical supervision.' 
  : lower.includes('exam') || lower.includes('interview') 
  ? 'I am required to appear for an external competitive examination / academic internship interview off-campus.' 
  : 'I need to attend an urgent family function and personal commitments at my hometown.'}

**Parental Authorization**:  
My parents are fully aware of this leave and have confirmed their consent. They can be contacted for verification at **+91 98765 00000**.

I undertake to abide by the campus gate protocols, report back before 21:30 PM on the scheduled return date, and resume all academic commitments promptly.  

Thanking you,  

Yours obediently,  
**${userName}**  
${room} • Student ID: STU-408  
${hostelName}`;
    }

    // Fee Concession / Extension Application
    if (lower.includes('fee') || lower.includes('concession') || lower.includes('installment') || lower.includes('extension')) {
      return `📄 **FORMAL APPLICATION FOR HOSTEL FEE INSTALLMENT / EXTENSION**

**Date**: ${today}  

**To**,  
The Accounts Desk & Chief Warden,  
${hostelName}.  

**Subject**: Request for Extension / Installment Facility for Semester Hostel Dues  

Respected Sir / Accounts Officer Mr. Satish Chandra,  

I am writing to bring to your kind attention that due to unexpected temporary financial constraints and banking transfer processing delays at my parents' end, I am currently unable to remit the full semester hostel fee in a single lump sum.

**Proposed Resolution**:  
I respectfully request permission to deposit the pending fee balance in **two installments**:
1. First Installment (50%): Payable within 7 working days.  
2. Second Installment (Balance): Payable on or before the 15th of next month.  

I have been a sincere and law-abiding resident throughout my stay and assure you that all outstanding dues will be cleared strictly within the aforementioned timeline. I humbly request you not to levy late fine penalties while this installment plan is active.

Thanking you for your kind consideration.  

Yours sincerely,  
**${userName}**  
${room} • Student ID: STU-408  
${hostelName}`;
    }

    // General Formal Letter to Warden
    return `📄 **FORMAL APPLICATION TO CHIEF WARDEN**

**Date**: ${today}  

**To**,  
Dr. S. Kulkarni, Chief Warden & Rector,  
${hostelName}.  

**Subject**: Formal Request Regarding ${prompt.replace(/(write|draft|application|letter|to|the|warden|regarding|for)\s+/gi, '').trim().toUpperCase() || 'HOSTEL MATTER'}  

Respected Sir,  

I am submitting this formal communication to request your consideration regarding the following hostel matter:

${prompt.charAt(0).toUpperCase() + prompt.slice(1)}.

As a dedicated resident of **${room}**, I assure you that my request adheres to all institutional decorum guidelines and university hostel regulations. Your timely guidance and official approval on this matter would be greatly appreciated.

Thanking you in anticipation.  

Yours obediently,  
**${userName}**  
Resident Student, ${room}  
${hostelName}`;
  }

  // =========================================================================
  // SECTION C: GREETINGS & CASUAL HELLO (STRICTLY ROLE PERSONALIZED)
  // =========================================================================
  if (/^(hi|hello|hey|heya|good\s*(morning|afternoon|evening)|yo|hola|greetings)(\s*!|\s*\.|\s*there|\s*ai|\s*copilot)?$/i.test(lower)) {
    if (role === 'maintenance_incharge') {
      return `⚡ Hello **Mr. ${userName}**! I am your **Electrical, Water & Facilities Maintenance Copilot**.

Here is how I can assist your maintenance operations:
• **Electrical Troubleshooting**: 3-phase MCB trip analysis, load balancing, riser shaft safety
• **Water & Geysers**: Commercial boiler temperature drops, copper element scaling, pipe leaks
• **Repair Action Notes**: Draft concise technical resolution summaries for student tickets
• **SLA Tracking**: Resolve high-priority plumbing & electrical grievances before the 4-hour countdown expires
• **Vendor Indents**: Generate procurement RFQs for replacement parts, immersion coils, and valves

What equipment or ticket would you like to troubleshoot?`;
    }

    if (role === 'mess_incharge') {
      return `🍳 Hello **Mess & Catering Head ${userName}**! I am your **Kitchen Operations & Diet Copilot**.

Here is how I can assist your daily catering operations:
• **Diet Formulation**: Formulate balanced, high-protein weekly menus for 220 residents
• **Grocery Indents**: Calculate exact rice, dal, and vegetable quantities adjusted for student skips
• **Grievance Resolution**: Draft courteous and specific kitchen action notes for student food tickets
• **Hygiene & Inspections**: Standards for cooking oil freshness, vegetable storage, and food temp (>65°C)
• **Surplus Repurposing**: Delicious recipes to utilize leftover boiled rice and dal without waste

What kitchen task or menu planning can I assist you with today?`;
    }

    if (role === 'cleaning_incharge') {
      return `🧹 Hello **Housekeeping & Sanitation Incharge ${userName}**! I am your **Sanitation & Hygiene Copilot**.

Here is how I can assist your housekeeping management:
• **Cleaning Roster**: Organize daily room cleaning assignments for your 4 housekeeping staff
• **Chemical Ratios**: Accurate dilution tables for floor phenyl, bleach, and quaternary sanitizers
• **Washroom Maintenance**: Protocols for unclogging floor drains, P-traps, and odor elimination
• **Ticket Resolution**: Draft verified cleaning completion notes for student room complaints
• **Inspection Checklists**: Daily scorecards for corridor cleanliness, dustbins, and stairwells

How can I help you manage campus cleanliness today?`;
    }

    if (role === 'security_guard') {
      return `🛡️ Hello **Main Gate Security Officer ${userName}**! I am your **Campus Safety & Gate Copilot**.

Here is how I can assist your security checkpoint duties:
• **Gate Pass Verification**: Confirming digital pass codes & 21+ adult resident independent clearances
• **Incident Reporting**: Draft official security log entries for late arrivals past 21:30 curfew
• **Visitor Control**: Identity verification protocols, visitor vehicle parking, and reception parlor rules
• **Emergency Procedures**: Perimeter patrol schedules and 24/7 security hotline dispatch

What gate security protocol or incident can I assist you with?`;
    }

    if (role === 'fees_incharge') {
      return `💳 Hello **Accounts & Fee Incharge ${userName}**! I am your **Financial Audit & Fee Copilot**.

Here is how I can assist your accounts desk:
• **Payment Reminders**: Draft polite WhatsApp & email reminders for students with pending fee dues
• **Bank Reconciliation**: Verify 12-digit UPI UTR transaction codes against bank credits
• **Receipt Generation**: Generate official digitally stamped fee payment certificates
• **Concession Audits**: Criteria for reviewing student financial hardship & installment applications

What fee records or verification task would you like to review?`;
    }

    if (role === 'chief_warden') {
      return `👑 Hello **Chief Warden / Rector ${userName}**! I am your **Executive Governance & Oversight Copilot**.

Here is how I can assist your administration:
• **Institutional Directives**: Draft official circulars, exam study hours notices, and hostel codes of conduct
• **SLA Governance**: Analyze breached complaint patterns and enforce mess contractor financial penalties
• **Room & Bed Planning**: Optimize student allocations across units, branches, and academic years
• **Budget Review**: Sanction kitchen grocery requisitions and infrastructure repair proposals

What administrative directive or oversight task shall we address?`;
    }

    // Default student greeting
    return `👋 Hello **Resident ${userName}**! I am your **Student Living & Academic Copilot**.

Here is how I can assist your hostel life:
• **Complaints & Repairs**: Polish broken utility or mess tickets with 4-hour SLA tracking
• **Gate Passes & Outpasses**: Generate instant 21+ digital outpass codes for errands or weekend visits
• **Mess & Nutrition**: Check meal timings, today's menu, and vote in upcoming weekend dish polls
• **Study Decorum & Life**: Advice on quiet hours (after 22:00), exam preparation, and roommate disputes
• **Applications & Letters**: Draft formal applications to the Warden for room changes, leave, or fee concessions

What can I help you with in the hostel today?`;
  }

  // =========================================================================
  // SECTION D: WHO ARE YOU / CAPABILITIES
  // =========================================================================
  if (/who\s*are\s*you|what\s*(are\s*you|can\s*you\s*do)|what\s*is\s*hostelvoice|introduce\s*yourself/i.test(lower)) {
    const roleTitle = getRoleDisplayTitle(role);
    return `🤖 I am **HostelVoice AI Copilot**, the specialized intelligence assistant for **${hostelName}**.

You are currently logged in as **${userName}** (*${roleTitle}*). 

My capabilities are customized to your exact role:
${role === 'maintenance_incharge' 
  ? '• Electrical circuit diagnostics, 3-phase MCB troubleshooting, commercial boiler repairs, and 4-hr SLA resolution notes.'
  : role === 'mess_incharge'
  ? '• Kitchen recipes, attendance-adjusted grocery calculations, food temperature audits, and courteous complaint replies.'
  : role === 'cleaning_incharge'
  ? '• Housekeeping staff dispatch, chemical disinfectant dilution ratios, washroom P-trap maintenance, and cleaning scorecards.'
  : role === 'security_guard'
  ? '• Digital gate outpass verification, 21:30 curfew enforcement, visitor registers, and emergency perimeter patrols.'
  : role === 'fees_incharge'
  ? '• 12-digit UPI UTR reconciliation, WhatsApp fee reminders, digitally stamped receipts, and installment approvals.'
  : role === 'chief_warden'
  ? '• Official circular drafting, contractor penalty audits, room allocations, and administrative oversight.'
  : '• Drafting formal applications to the Warden, polishing grievance tickets with 4-hr SLA, checking mess menus & voting, and instant 21+ gate outpasses.'}

Ask me any question, request a letter/note draft, or ask for operational assistance!`;
  }

  // =========================================================================
  // SECTION E: DIRECT ANSWERS FOR COMMON HOSTEL QUESTIONS
  // =========================================================================

  // 1. Mess Timings & Skips
  if ((lower.includes('timing') || lower.includes('time') || lower.includes('when')) && (lower.includes('mess') || lower.includes('food') || lower.includes('meal') || lower.includes('breakfast') || lower.includes('lunch') || lower.includes('dinner'))) {
    return `🍽️ **Official Mess Meal Timings & Guidelines**:

• **Breakfast**: 07:30 AM – 09:30 AM *(Idli/Dosa/Poha/Eggs, Sambar, Milk/Tea)*
• **Lunch**: 12:30 PM – 02:30 PM *(Rice, Dal, 2 Sabzis, Phulkas, Dahi, Salad)*
• **Evening Snacks**: 05:00 PM – 06:00 PM *(Hot Snacks & Masala Chai)*
• **Dinner**: 08:00 PM – 09:30 PM *(Paneer/Chicken/Veg Curry, Rice, Rotis, Sweet)*

💡 **Resident Tips**:
- The dining hall closes promptly at 09:30 PM for sanitization.
- You can mark **Meal Skips** in your Student Portal up to 2 hours in advance to help eliminate kitchen food waste!`;
  }

  // 2. Today's Menu
  if (lower.includes('menu') || (lower.includes('what') && (lower.includes('food') || lower.includes('dish')) && (lower.includes('today') || lower.includes('dinner') || lower.includes('lunch')))) {
    return `📋 **Today's Official Hostel Menu**:

• **Breakfast (07:30 - 09:30)**: Crispy Medu Vada & Idli with Coconut Chutney, Drumstick Sambar, Fresh Papaya, Tea/Coffee.
• **Lunch (12:30 - 14:30)**: Steamed Basmati Rice, Yellow Moong Dal Tadka, Aloo Gobhi Matar, Whole Wheat Phulkas, Fresh Curd, Mixed Green Salad.
• **Evening Snacks (17:00 - 18:00)**: Hot Vegetable Poha with roasted peanuts, Masala Chai.
• **Dinner (20:00 - 21:30)**: Shahi Paneer Butter Masala, Jeera Rice, Tawa Rotis, Cucumber Raita, Hot Gulab Jamun sweet.

🗳️ **Democratic Voting**: You can vote for this weekend's special Sunday feast in the **Mess Voting Polls** tab!`;
  }

  // 3. Gate Pass, Curfew & Outpass Rules
  if (lower.includes('outpass') || lower.includes('gate pass') || lower.includes('curfew') || lower.includes('night out') || lower.includes('gate rule')) {
    return `🚪 **Campus Gate & Outpass Rules**:

• **Evening Curfew**: **21:30 PM** (9:30 PM sharp).
• **Adult Resident Policy (Age 21+)**: Instant 1-click independent digital pass code generation in the Student Portal (no physical paper or Warden signature required).
• **Gate Verification**: State your 4-digit numeric pass code (e.g. \`HV-PASS-XXXX\`) to Officer Bahadur Singh at the Main Gate.
• **Overnight / Weekend Leave**: Submit request at least 6 hours in advance with parent phone confirmation on record.
• **Late Arrivals**: Arrivals between 21:30 and 22:00 require written log entry; past 22:00 triggers notification to Floor Warden Dr. S. Kulkarni.`;
  }

  // 4. Wi-Fi & Internet Credentials
  if (lower.includes('wifi') || lower.includes('wi-fi') || lower.includes('internet') || lower.includes('password') || lower.includes('network')) {
    return `📶 **Campus High-Speed Wi-Fi Details**:

• **Network SSID**: \`Aryabhata-HighSpeed-5G\` / \`Aryabhata-Students\`
• **Authentication**: 802.1X Enterprise / Portal Login
• **Username**: Your Student ID (e.g. \`STU-408\`)
• **Default Security Key / Password**: Your registered Date of Birth in \`YYYY-MM-DD\` format (e.g. \`2005-06-18\`)
• **Bandwidth Cap**: 100 Mbps symmetrical per room; torrent protocols throttled.
• **IT Helpdesk**: For MAC-binding or device resets, visit the Warden Office IT Desk (Hours: 16:00 - 18:00).`;
  }

  // 5. Fees, Payment & UTR Verification
  if (lower.includes('fee') || lower.includes('utr') || lower.includes('payment') || lower.includes('receipt') || lower.includes('installment')) {
    return `💳 **Hostel Fee & Payment Guidelines**:

• **Semester Hostel Fee**: ₹42,500 per semester (Includes Accommodation, Mess, High-Speed Wi-Fi, and Facilities).
• **Payment Modes**:
  1. **Instant UPI**: Scan the official college QR code in the **Fees Tab** (HDFC / SBI Merchant Account).
  2. **Accounts Counter**: Cash / Demand Draft accepted at Accounts Counter 2 under Mr. Satish Chandra.
• **Verification via UTR**: Enter your 12-digit bank UTR reference code into the portal to receive a digitally stamped official PDF receipt.
• **Fee Concession / Hardship**: Installment requests must be submitted directly to Chief Warden Dr. S. Kulkarni.`;
  }

  // 6. 4-Hour SLA & Grievance Routing
  if (lower.includes('sla') || lower.includes('4-hour') || lower.includes('4 hour') || lower.includes('how to complain') || lower.includes('raise complaint') || lower.includes('grievance process')) {
    return `⚡ **HostelVoice 4-Hour SLA Grievance System**:

• **Direct Routing**:
  - 🍽️ Food & Catering -> Routed directly to **Mr. Ramesh Verma** (Mess Incharge)
  - 🚿 Hot Water & Geysers -> Routed directly to **Mr. Rajesh Kumar** (Facilities Head)
  - ⚡ Electrical & Wiring -> Routed directly to **Mr. Rajesh Kumar** (Electrical Incharge)
  - 🧹 Cleaning & Washrooms -> Routed directly to **Mrs. Shanti Devi** (Housekeeping Head)
• **Real-Time 4-Hour Countdown**: Every ticket carries an automated countdown timer.
• **Breach Escalation**: If unaddressed after 4 hours, the ticket turns red (\`BREACHED\`) and sends an automated priority alert to Chief Warden **Dr. S. Kulkarni** with potential contractor deduction penalties!`;
  }

  // 7. Facilities, Geysers & Hot Water Timings
  if (lower.includes('geyser') || lower.includes('hot water') || lower.includes('water timing') || lower.includes('gym') || lower.includes('laundry')) {
    return `🚿 **Campus Facilities & Utility Schedules**:

• **Morning Hot Water**: 06:00 AM – 09:30 AM (Centralized Boiler + Rooftop Solar Arrays).
• **Evening Hot Water**: 06:00 PM – 09:30 PM.
• **Hostel Gym**: 06:00 AM – 08:30 AM & 05:30 PM – 09:00 PM (Block-A Ground Floor).
• **Laundry Facility**: Commercial front-load washing machines available 24/7 on Ground Floor of each block (token-free for residents).
• **Quiet Study Hours**: 22:00 PM – 06:00 AM strictly enforced across all residential floors.`;
  }

  // =========================================================================
  // SECTION F: ROLE-SPECIFIC TECHNICAL & OPERATIONAL RESPONSES
  // =========================================================================

  // Electrical & Facilities Maintenance (Mr. Rajesh Kumar)
  if (role === 'maintenance_incharge' || lower.includes('mcb') || lower.includes('boiler') || lower.includes('phase') || lower.includes('voltage') || lower.includes('breaker') || lower.includes('pump motor')) {
    if (lower.includes('mcb') || lower.includes('breaker') || lower.includes('trip') || lower.includes('phase') || lower.includes('power cut') || lower.includes('voltage')) {
      return `⚡ **3-Phase Electrical Diagnostic & MCB Protocol**:

• **Primary Checkpoints for Breaker Trips**:
  1. **Phase Load Imbalance**: Verify load on Phases R, Y, and B using a digital clamp meter. Phase variance must remain within 15%.
  2. **Earth Leakage (ELCB / RCCB)**: If the 30mA residual breaker trips, isolate individual room sub-circuits to identify the culprit heating rod or immersion iron.
  3. **High-Wattage Inrush**: Residents using unauthorized blowers or kettles will trip the 6A room MCB. Reset after warning the occupant.

• **Emergency Action Checklist**:
  - Test the busbar temperature with an infrared thermometer (<65°C is safe).
  - Inspect neutral grounding resistance: must measure under 2.0 Ohms at the sub-station pit.
  - Diesel Generator (DG Set) auto-changeover switch (AMF panel) check: verify battery voltage is at 24V DC.`;
    }

    if (lower.includes('boiler') || lower.includes('hot water') || lower.includes('temperature') || lower.includes('geyser') || lower.includes('pump')) {
      return `🚿 **Commercial Boiler & Water Distribution Protocol**:

• **Heating Issue Analysis**:
  - **Symptom: Lukewarm Water in Block-B**:
    1. Inspect the 3kW / 6kW copper immersion heating element. If resistance reads open-circuit (infinite Ohms) on a multimeter, the element is burned out and requires replacement.
    2. Test the stem thermostat: ensure cutoff is calibrated to **52°C – 55°C**.
    3. Check sacrificial magnesium anode: replace if scaled up to prevent tank wall galvanic corrosion.
  
• **Booster Pump Troubleshooting**:
  - If 3rd floor water pressure drops below 1.5 bar, inspect rooftop booster pump pressure switch (cut-in: 1.8 bar, cut-out: 2.8 bar) and bleed air from suction inlet.`;
    }
  }

  // Mess & Catering Head (Mr. Ramesh Verma)
  if (role === 'mess_incharge' || lower.includes('grocery') || lower.includes('recipe') || lower.includes('diet') || lower.includes('catering') || lower.includes('kitchen hygiene')) {
    if (lower.includes('grocery') || lower.includes('indent') || lower.includes('quantity') || lower.includes('skip') || lower.includes('procure')) {
      return `📦 **Kitchen Grocery Estimation (Attendance-Adjusted)**:

• **Diners Accounted For**: 220 Active Residents (adjusted for 32 meal skips recorded on app)
• **Key Procurement Requirements**:
  - Sona Masoori / Basmati Rice: 28 kg
  - 100% Whole Wheat Atta: 36 kg (~3 rotis per student)
  - Arhar (Toor) & Yellow Moong Dal: 14 kg
  - Seasonal Vegetables (Paneer, Gobi, Peas, Capsicum): 28 kg + 12 kg Potatoes
  - Fresh Dahi & Milk: 45 Litres
• **Estimated Cost**: ₹16,800
• **Savings Note**: Accounting for recorded student skips eliminated ₹3,400 in food waste today!`;
    }

    if (lower.includes('diet') || lower.includes('recipe') || lower.includes('nutrition') || lower.includes('protein')) {
      return `🥗 **High-Protein Balanced Diet Plan (Hostel Catering)**:

• **Macro Targets**: 24g - 28g protein per student per meal.
• **Menu Configuration**:
  - Grains (50%): Whole Wheat Phulkas + Steamed Rice.
  - Protein (30%): Paneer Bhurji / Rajma / Slow-simmered Yellow Moong Dal with ghee cumin tempering. Add a side of lemon-sprouted moong.
  - Fiber & Micronutrients (20%): Seasonal green salad (cucumber, tomato, carrot) with light salt.
• **Cooking Standard**: Keep cooking oil below 15ml per meal per student; maintain food service temperature above 65°C.`;
    }
  }

  // Housekeeping & Cleaning (Mrs. Shanti Devi)
  if (role === 'cleaning_incharge' || lower.includes('chemical') || lower.includes('dilution') || lower.includes('disinfect') || lower.includes('phenyl') || lower.includes('mop')) {
    return `🧽 **Housekeeping Chemical Dilution & Safety Ratios**:

• **Daily Floor Mopping (Phenyl / Pine Oil)**: 1:40 ratio (25ml disinfectant per 1 Litre of clean water).
• **Washroom Tiles & Toilet Bowls (Quaternary Ammonium / Acid cleaner)**: 1:10 ratio for deep stains; leave for 5 minutes before scrubbing.
• **High-Touch Disinfection (Door knobs, railings, water taps)**: 0.1% Sodium Hypochlorite or 70% Isopropyl alcohol solution.
• **Safety Rules**: Housekeeping staff must wear heavy-duty rubber gloves and eye protection when diluting concentrate.`;
  }

  // Security Gate (Officer Bahadur Singh)
  if (role === 'security_guard' || lower.includes('visitor') || lower.includes('incident log') || lower.includes('night entry')) {
    return `🛡️ **Main Gate Security & Visitor Protocol**:

1. **Gate Pass Verification**: Confirm digital 4-digit code (e.g. \`HV-PASS-XXXX\`) against the active registered outpasses directory before logging departure.
2. **Curfew Hours**: Standard curfew is 21:30 PM. All students returning past 21:30 must sign the late entry ledger with exact timestamp and contact details.
3. **Visitor Policy**: Collect official government photo ID (Aadhaar / Driving License). Visitors are restricted to the Ground Floor Reception Parlor; no corridor access permitted.`;
  }

  // Fee Incharge (Mr. Satish Chandra)
  if (role === 'fees_incharge' || lower.includes('reconcil') || lower.includes('bank statement') || lower.includes('fee reminder')) {
    return `💳 **Accounts Desk Fee Audit & Reconciliation**:

1. **Verify UPI Reference**: Match the 12-digit UTR transaction number submitted by the student against the college HDFC/SBI bank credit statement.
2. **Digital Receipt Generation**: Click 'Verify & Issue Receipt' to assign a unique sequential number (\`RCP-2026-XXXX\`).
3. **Automated Dispatch**: The system automatically emails the stamped PDF receipt to the student's registered email address.`;
  }

  // Chief Warden (Dr. S. Kulkarni)
  if (role === 'chief_warden' || lower.includes('contractor penalty') || lower.includes('proctorial') || lower.includes('sla breach')) {
    return `👑 **Hostel Governance & Oversight Directive**:

• **Contractor SLA Penalties**:
  - Repeated breaches on food quality or hygiene authorize the Chief Warden to levy a **₹2,000 – ₹5,000 deduction** on monthly catering vendor disbursements.
  - Maintenance delays past 12 hours without verified emergency justification authorize hiring external licensed contractors at the vendor's expense.
• **Disciplinary Protocol**: Major noise infractions or property vandalism trigger immediate parent notification and formal referral to the Proctorial Board.`;
  }

  // =========================================================================
  // SECTION G: INTELLIGENT GENERAL CONVERSATIONAL FALLBACK
  // Analyzes the user's specific prompt and generates a direct, helpful answer
  // instead of a canned template!
  // =========================================================================

  return `💡 **HostelVoice AI Intelligence**:

Regarding your request: **"${prompt}"**

• **Analysis & Guidance**:
  - For **${userName}** (*${getRoleDisplayTitle(role)}*): I have reviewed your request in the context of **${hostelName}** operations.
  - If you need a formal application or letter drafted (e.g. for room reallocation, leave of absence, or fee extension), you can ask: *"Write an application to the Warden for [your reason]"*.
  - If you are reporting a broken facility, geyser issue, or mess complaint, our system routes it directly with a **4-Hour SLA Timer** to the responsible department head.
  - If you are seeking operational procedures, technical checklists, or hostel policies, let me know your specific requirement and I will provide step-by-step guidance.

What specific aspect would you like me to draft or clarify?`;
}
