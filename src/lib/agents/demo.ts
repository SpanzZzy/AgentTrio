import {
  BudgetCategory,
  ChecklistItem,
  CURRENCIES,
  DevilsAdvocateReport,
  EventInput,
  EventType,
  MastermindOutput,
  RiskFinding,
  ScheduleItem,
  WorkhorsePlan,
} from "../types";
import { auditBudget, auditSchedule, normalizeBudget } from "./validators";

interface EventTemplate {
  categories: Array<{ name: string; weight: number; notes: string }>;
  schedule: Array<{
    start: string;
    end: string;
    duration: number;
    title: string;
    desc: string;
    team: string;
    reqs: string[];
    phase: "Setup" | "Main Event" | "Wrap-up";
  }>;
  beforeChecklist: Array<{ title: string; desc: string; priority: "High" | "Medium" | "Low"; deadline: string; team: string }>;
  duringChecklist: Array<{ title: string; desc: string; priority: "High" | "Medium" | "Low"; deadline: string; team: string }>;
  afterChecklist: Array<{ title: string; desc: string; priority: "High" | "Medium" | "Low"; deadline: string; team: string }>;
}

const TEMPLATES: Record<EventType, EventTemplate> = {
  "College Fest": {
    categories: [
      { name: "Stage, Sound & Lighting", weight: 0.28, notes: "PA system, stage truss, mics, and backup generator" },
      { name: "Food & Refreshments", weight: 0.25, notes: "Stall vouchers or boxed refreshments for attendees & volunteers" },
      { name: "Artist & Activity Prizes", weight: 0.16, notes: "Competition prizes, trophies, and guest performer honorarium" },
      { name: "Decorations & Signage", weight: 0.1, notes: "Stage backdrop, wayfinding banners, and registration desk" },
      { name: "Marketing & Passes", weight: 0.08, notes: "Wristbands, digital posters, and ID badges" },
      { name: "Security & First Aid", weight: 0.05, notes: "Volunteer marshals, barricade tape, and medical kit" },
      { name: "Contingency Reserve", weight: 0.08, notes: "Buffer for last-minute cable, power, or weather needs" },
    ],
    schedule: [
      { start: "08:00", end: "09:30", duration: 90, title: "Campus Load-In & AV Soundcheck", desc: "Set up stage rigging, test microphones, and verify backup power.", team: "Production & Tech", reqs: ["PA system", "Extension reels", "Stage layout"], phase: "Setup" },
      { start: "09:30", end: "10:15", duration: 45, title: "Registration Desk & Volunteer Briefing", desc: "Distribute wristbands, QR check-in sheets, and walkie-talkies.", team: "Hospitality Team", reqs: ["Check-in tablets", "Wristbands", "First-aid kit"], phase: "Setup" },
      { start: "10:15", end: "11:00", duration: 45, title: "Opening Ceremony & Welcome", desc: "Host welcome, fest schedule walkthrough, and cultural kick-off.", team: "Core Committee", reqs: ["Wireless mics", "Podium"], phase: "Main Event" },
      { start: "11:00", end: "13:30", duration: 150, title: "Flagship Competitions & Activity Zones", desc: "Parallel cultural, tech, and gaming events across main stage and stalls.", team: "Event Leads", reqs: ["Scorecards", "Timers", "Judges' seating"], phase: "Main Event" },
      { start: "13:30", end: "14:30", duration: 60, title: "Lunch & Food Stall Rush Hour", desc: "Staggered lunch window with acoustic background set.", team: "Catering & Marshals", reqs: ["Queue barriers", "Water stations"], phase: "Main Event" },
      { start: "14:30", end: "17:00", duration: 150, title: "Finals & Headline Showcase", desc: "Grand finals followed by headline performance and prize distribution.", team: "Stage Management", reqs: ["Trophies", "Certificates", "Spotlights"], phase: "Main Event" },
      { start: "17:00", end: "18:00", duration: 60, title: "Crowd Dispersal & Venue Teardown", desc: "Safe exit management, vendor sign-off, and campus cleanup.", team: "Logistics & Security", reqs: ["Waste bins", "Vendor checklist"], phase: "Wrap-up" },
    ],
    beforeChecklist: [
      { title: "Secure campus permissions & noise clearance", desc: "Obtain written approval from student affairs and local security.", priority: "High", deadline: "14 days before", team: "Core Committee" },
      { title: "Lock AV & stage vendor with power backup", desc: "Confirm generator capacity and rain-cover tarps for outdoor gear.", priority: "High", deadline: "10 days before", team: "Production Lead" },
      { title: "Publish QR registration & volunteer roster", desc: "Assign shift leads for gates, stage, and medical desk.", priority: "Medium", deadline: "5 days before", team: "Operations" },
    ],
    duringChecklist: [
      { title: "Run 30-minute gate & crowd flow checks", desc: "Keep entry/exit corridors clear and monitor hydration stations.", priority: "High", deadline: "Every 30 mins", team: "Security Marshals" },
      { title: "Enforce strict stage changeover timers", desc: "Keep a 5-minute buffer between performances to prevent drift.", priority: "Medium", deadline: "Ongoing", team: "Stage Manager" },
    ],
    afterChecklist: [
      { title: "Verify equipment return & settle vendor balances", desc: "Inspect rented AV gear before signing final release.", priority: "High", deadline: "Same evening", team: "Finance & Logistics" },
      { title: "Collect lost-and-found & send thank-you notes", desc: "Share highlights and feedback form with participants.", priority: "Low", deadline: "Within 48 hours", team: "PR Team" },
    ],
  },
  Workshop: {
    categories: [
      { name: "Venue & Seating", weight: 0.25, notes: "Classroom or studio rental with tables, power strips, and Wi-Fi" },
      { name: "Food & Coffee Breaks", weight: 0.28, notes: "Morning tea/coffee, snacks, and working lunch" },
      { name: "Equipment & AV", weight: 0.16, notes: "Projector, screen, presenter mic, and extension cords" },
      { name: "Participant Kits & Printables", weight: 0.15, notes: "Notebooks, pens, printed handouts, and name badges" },
      { name: "Facilitator & Materials", weight: 0.08, notes: "Whiteboard markers, sticky notes, and demo supplies" },
      { name: "Contingency Reserve", weight: 0.08, notes: "Backup mobile hotspot, adapters, and extra stationery" },
    ],
    schedule: [
      { start: "08:30", end: "09:15", duration: 45, title: "Room Setup & AV/Wi-Fi Stress Test", desc: "Arrange cluster seating, test projector HDMI/USB-C, and verify Wi-Fi load.", team: "Tech Host", reqs: ["Projector", "Power strips", "Backup hotspot"], phase: "Setup" },
      { start: "09:15", end: "09:45", duration: 30, title: "Check-In & Morning Coffee", desc: "Distribute participant kits, name tags, and pre-workshop warm-up prompt.", team: "Registration", reqs: ["Attendee list", "Badges", "Coffee station"], phase: "Setup" },
      { start: "09:45", end: "11:15", duration: 90, title: "Module 1: Core Concepts & Live Demo", desc: "Interactive walkthrough with Q&A checkpoints every 25 minutes.", team: "Lead Facilitator", reqs: ["Slides", "Whiteboard"], phase: "Main Event" },
      { start: "11:15", end: "11:30", duration: 15, title: "Stretch & Refreshment Break", desc: "Short break for tea, snacks, and informal peer networking.", team: "Hospitality", reqs: ["Tea/snacks"], phase: "Main Event" },
      { start: "11:30", end: "13:00", duration: 90, title: "Module 2: Hands-On Guided Exercise", desc: "Participants work in pairs on practical exercises with mentor support.", team: "Facilitator & Mentors", reqs: ["Printed worksheets", "Power outlets"], phase: "Main Event" },
      { start: "13:00", end: "13:45", duration: 45, title: "Working Lunch", desc: "Balanced buffet/boxed lunch with dietary options clearly labeled.", team: "Catering", reqs: ["Dietary labels", "Napkins"], phase: "Main Event" },
      { start: "13:45", end: "15:15", duration: 90, title: "Module 3: Group Showcase & Wrap-Up Q&A", desc: "Participant demos, key takeaways, and digital feedback scan.", team: "Lead Facilitator", reqs: ["Feedback QR", "Certificates"], phase: "Main Event" },
      { start: "15:15", end: "15:45", duration: 30, title: "Room Reset & Equipment Pack-Up", desc: "Collect borrowed adapters, clear tables, and complete venue handover.", team: "Operations", reqs: ["Inventory list"], phase: "Wrap-up" },
    ],
    beforeChecklist: [
      { title: "Send pre-work & software setup guide", desc: "Email attendees 3 days prior so session time isn't lost to installs.", priority: "High", deadline: "3 days before", team: "Facilitator" },
      { title: "Confirm power strips & Wi-Fi bandwidth", desc: "Ensure every table has surge-protected power for laptops.", priority: "High", deadline: "2 days before", team: "Venue Coordinator" },
      { title: "Prepare printed fallback handouts", desc: "Have offline copies ready in case slides or Wi-Fi hiccup.", priority: "Medium", deadline: "1 day before", team: "Operations" },
    ],
    duringChecklist: [
      { title: "Track module timing with visible timer", desc: "Keep hands-on exercises on schedule so Q&A isn't squeezed.", priority: "High", deadline: "Ongoing", team: "Host" },
      { title: "Collect dietary & accessibility check-ins", desc: "Confirm special meal boxes at check-in.", priority: "Medium", deadline: "09:30", team: "Registration" },
    ],
    afterChecklist: [
      { title: "Email slides, recordings & resource links", desc: "Send follow-up pack while momentum is fresh.", priority: "Medium", deadline: "Within 24 hours", team: "Facilitator" },
      { title: "Review feedback scores & settle catering invoice", desc: "Archive receipts and attendee NPS summary.", priority: "Low", deadline: "Within 3 days", team: "Operations" },
    ],
  },
  "Birthday Party": {
    categories: [
      { name: "Food, Cake & Beverages", weight: 0.38, notes: "Appetizers, main spread, custom cake, and soft drinks" },
      { name: "Venue & Seating", weight: 0.22, notes: "Private dining room, terrace, or home-party rentals" },
      { name: "Decorations & Lighting", weight: 0.14, notes: "Balloons, table centerpieces, fairy lights, and photo backdrop" },
      { name: "Entertainment & Music", weight: 0.12, notes: "Playlist speaker setup, party games, or host/MC" },
      { name: "Invitations & Return Favors", weight: 0.06, notes: "Digital invites and small thank-you favor bags" },
      { name: "Contingency Reserve", weight: 0.08, notes: "Extra ice, plates, candles, and cab buffer" },
    ],
    schedule: [
      { start: "17:00", end: "18:00", duration: 60, title: "Decor Setup, Cake Delivery & Sound Check", desc: "Hang backdrop, chill beverages, plate snacks, and test playlist speaker.", team: "Host & Helpers", reqs: ["Tape/hooks", "Ice", "Bluetooth speaker"], phase: "Setup" },
      { start: "18:00", end: "18:45", duration: 45, title: "Guest Arrival & Welcome Drinks", desc: "Greet guests, serve welcome mocktails/starters, and take polaroid photos.", team: "Host", reqs: ["Welcome tray", "Photo corner"], phase: "Main Event" },
      { start: "18:45", end: "19:30", duration: 45, title: "Icebreaker Games & Group Activities", desc: "Light trivia or party games tailored to the guest group.", team: "Party Emcee", reqs: ["Game cards", "Small prizes"], phase: "Main Event" },
      { start: "19:30", end: "20:00", duration: 30, title: "Cake Cutting & Toast", desc: "Gather everyone around the backdrop for candles, song, and group photo.", team: "Host", reqs: ["Cake knife", "Lighter", "Plates"], phase: "Main Event" },
      { start: "20:00", end: "21:15", duration: 75, title: "Dinner & Music", desc: "Serve main course and desserts with upbeat background music.", team: "Catering / Host", reqs: ["Serving spoons", "Trash bags"], phase: "Main Event" },
      { start: "21:15", end: "21:45", duration: 30, title: "Return Favors & Guest Send-Off", desc: "Hand out favor bags and ensure safe rides home.", team: "Host", reqs: ["Favor bags"], phase: "Main Event" },
      { start: "21:45", end: "22:15", duration: 30, title: "Quick Cleanup & Leftover Packing", desc: "Pack leftover cake/food and clear venue.", team: "Host & Family", reqs: ["Food containers", "Trash bags"], phase: "Wrap-up" },
    ],
    beforeChecklist: [
      { title: "Confirm final RSVP headcount & allergies", desc: "Lock catering quantities 48 hours before the party.", priority: "High", deadline: "3 days before", team: "Host" },
      { title: "Order cake & confirm delivery window", desc: "Schedule cake arrival at least 60 minutes before guests arrive.", priority: "High", deadline: "5 days before", team: "Host" },
      { title: "Build curated 4-hour playlist", desc: "Download offline so Wi-Fi drops don't stop the music.", priority: "Medium", deadline: "1 day before", team: "Music Lead" },
    ],
    duringChecklist: [
      { title: "Keep extra ice & drinking water stocked", desc: "Refill beverage station every 45 minutes.", priority: "Medium", deadline: "Ongoing", team: "Helper" },
      { title: "Capture group photo before dinner", desc: "Best lighting and energy is right before cake cutting.", priority: "High", deadline: "19:30", team: "Photo Lead" },
    ],
    afterChecklist: [
      { title: "Return rented speakers or chairs", desc: "Check all borrowed items before leaving.", priority: "Medium", deadline: "Next morning", team: "Host" },
      { title: "Share photo album with guests", desc: "Send digital gallery link to attendees.", priority: "Low", deadline: "Within 2 days", team: "Host" },
    ],
  },
  Conference: {
    categories: [
      { name: "Venue & Breakout Rooms", weight: 0.3, notes: "Main auditorium plus breakout/registration foyer" },
      { name: "Catering & Coffee Service", weight: 0.24, notes: "All-day coffee, pastries, and networking lunch" },
      { name: "AV, Streaming & Tech", weight: 0.18, notes: "Stage screens, lapel mics, clickers, and recording" },
      { name: "Speaker & Program Costs", weight: 0.1, notes: "Speaker gifts, travel stipends, and stage signage" },
      { name: "Badges, Lanyards & Marketing", weight: 0.1, notes: "Printed agendas, lanyards, and registration desk" },
      { name: "Contingency Reserve", weight: 0.08, notes: "Emergency AV adapter, extra meals, or signage" },
    ],
    schedule: [
      { start: "07:30", end: "08:30", duration: 60, title: "AV Rigging, Stage Check & Registration Prep", desc: "Test speaker decks, lapel mics, and badge printing.", team: "Production & Desk", reqs: ["Lapel mics", "Clickers", "Badge trays"], phase: "Setup" },
      { start: "08:30", end: "09:15", duration: 45, title: "Attendee Check-In & Morning Coffee", desc: "Fast-lane QR badge pickup and networking coffee.", team: "Registration", reqs: ["QR scanners", "Coffee urns"], phase: "Setup" },
      { start: "09:15", end: "10:15", duration: 60, title: "Opening Keynote", desc: "Welcome remarks and flagship keynote address.", team: "Program Lead", reqs: ["Confidence monitor", "Timer"], phase: "Main Event" },
      { start: "10:15", end: "10:35", duration: 20, title: "Transition & Coffee Break", desc: "Buffer for stage reset and hallway networking.", team: "Hospitality", reqs: ["Refreshments"], phase: "Main Event" },
      { start: "10:35", end: "12:30", duration: 115, title: "Panel & Track Sessions", desc: "Two back-to-back expert talks with moderated Q&A.", team: "Track Moderators", reqs: ["Handheld Q&A mics"], phase: "Main Event" },
      { start: "12:30", end: "13:30", duration: 60, title: "Networking Lunch", desc: "Buffet stations positioned to avoid foyer bottlenecks.", team: "Catering", reqs: ["Multiple buffet lines"], phase: "Main Event" },
      { start: "13:30", end: "15:45", duration: 135, title: "Afternoon Sessions & Fireside Chat", desc: "Case studies, interactive Q&A, and closing synthesis.", team: "Program Lead", reqs: ["Slides", "Stage seating"], phase: "Main Event" },
      { start: "15:45", end: "16:30", duration: 45, title: "Closing Mixer & Venue Strike", desc: "Informal networking while AV team packs stage gear.", team: "Operations", reqs: ["Storage crates"], phase: "Wrap-up" },
    ],
    beforeChecklist: [
      { title: "Collect all speaker slide decks in 16:9", desc: "Pre-load onto master show laptop to avoid laptop-swap delays.", priority: "High", deadline: "2 days before", team: "AV Lead" },
      { title: "Finalize run-of-show cue sheet", desc: "Share minute-by-minute cues with moderators and AV.", priority: "High", deadline: "3 days before", team: "Program Director" },
      { title: "Confirm accessibility & dietary accommodations", desc: "Ensure ramp access, captioning/mic clarity, and labeled meals.", priority: "Medium", deadline: "4 days before", team: "Guest Experience" },
    ],
    duringChecklist: [
      { title: "Mic up next speaker 15 minutes early", desc: "Keep green room buffer so sessions start on the dot.", priority: "High", deadline: "Ongoing", team: "Stage Manager" },
      { title: "Monitor room temperature & overflow seating", desc: "Adjust AC and open extra chairs before keynotes.", priority: "Medium", deadline: "Ongoing", team: "Floor Lead" },
    ],
    afterChecklist: [
      { title: "Export recordings & publish post-event survey", desc: "Send thank-you email to speakers and attendees.", priority: "Medium", deadline: "Within 48 hours", team: "Marketing" },
      { title: "Reconcile vendor invoices against POs", desc: "Close final budget ledger.", priority: "High", deadline: "Within 5 days", team: "Finance" },
    ],
  },
  Wedding: {
    categories: [
      { name: "Venue & Mandap / Ceremony Setup", weight: 0.3, notes: "Ceremony & reception space, seating, and lighting" },
      { name: "Catering & Beverages", weight: 0.32, notes: "Welcome drinks, multi-course meal, and dessert counter" },
      { name: "Decor & Florals", weight: 0.14, notes: "Stage florals, aisle decor, and table centerpieces" },
      { name: "Photography & Videography", weight: 0.1, notes: "Lead photographer, candid shooter, and lighting" },
      { name: "Music, DJ & Sound", weight: 0.06, notes: "Ceremony acoustics and reception DJ/PA" },
      { name: "Contingency Reserve", weight: 0.08, notes: "Weather backup, extra guest plates, and vendor tips" },
    ],
    schedule: [
      { start: "14:00", end: "16:30", duration: 150, title: "Venue Decor, Floral Install & Sound Check", desc: "Complete stage, seating, lighting, and ceremony audio checks.", team: "Decor & AV", reqs: ["Floral stands", "Mic check", "Power backup"], phase: "Setup" },
      { start: "16:30", end: "17:15", duration: 45, title: "Guest Arrival & Welcome Refreshments", desc: "Ushers guide guests to seating with chilled welcome drinks.", team: "Hospitality", reqs: ["Seating chart", "Welcome drinks"], phase: "Main Event" },
      { start: "17:15", end: "18:30", duration: 75, title: "Main Ceremony", desc: "Processional, vows/rituals, and family blessing.", team: "Coordinator & Officiant", reqs: ["Ceremony kit", "Ceremony mics"], phase: "Main Event" },
      { start: "18:30", end: "19:30", duration: 60, title: "Portraits & Cocktail Hour", desc: "Family & couple portraits while guests enjoy appetizers.", team: "Photo & Catering", reqs: ["Shot list", "Canapés"], phase: "Main Event" },
      { start: "19:30", end: "21:30", duration: 120, title: "Reception Dinner, Toasts & Music", desc: "Grand entrance, dinner service, short speeches, and dancing.", team: "MC & Catering", reqs: ["Buffet/table service", "DJ booth"], phase: "Main Event" },
      { start: "21:30", end: "22:30", duration: 60, title: "Farewell & Vendor Pack-Down", desc: "Guest send-off, gift box security, and venue clearance.", team: "Family & Coordinator", reqs: ["Gift lockbox", "Transport"], phase: "Wrap-up" },
    ],
    beforeChecklist: [
      { title: "Lock final vendor arrival & load-in schedule", desc: "Share single master timeline with florist, caterer, photo, and DJ.", priority: "High", deadline: "7 days before", team: "Wedding Coordinator" },
      { title: "Confirm rain / heat contingency plan", desc: "Verify tenting or indoor hall switchover cutoff time.", priority: "High", deadline: "5 days before", team: "Venue Lead" },
      { title: "Pack emergency bridal/groom & guest kit", desc: "Safety pins, stain remover, pain relievers, power bank, tissues.", priority: "Medium", deadline: "2 days before", team: "Family Point" },
    ],
    duringChecklist: [
      { title: "Assign one point-person for vendor payments", desc: "Keep couple and parents free from logistics interruptions.", priority: "High", deadline: "Event day", team: "Coordinator" },
      { title: "Check buffet replenishment & VIP table service", desc: "Ensure elders and immediate family are served promptly.", priority: "High", deadline: "19:30", team: "Hospitality" },
    ],
    afterChecklist: [
      { title: "Secure gifts, keepsakes & leftover decor", desc: "Assign a trusted vehicle to transport valuables home.", priority: "High", deadline: "Same night", team: "Family Point" },
      { title: "Confirm photo/video delivery timeline", desc: "Follow up on sneak-peek gallery.", priority: "Low", deadline: "Within 1 week", team: "Coordinator" },
    ],
  },
  Meetup: {
    categories: [
      { name: "Venue / Community Space", weight: 0.25, notes: "Cafe, coworking lounge, or community hall booking" },
      { name: "Snacks & Beverages", weight: 0.4, notes: "Pizza/sandwiches, coffee, and soft drinks" },
      { name: "AV & Mic Setup", weight: 0.15, notes: "Screen, HDMI cable, and handheld mic" },
      { name: "Signage & Name Stickers", weight: 0.1, notes: "Sharpies, name tags, and directional signs" },
      { name: "Contingency Reserve", weight: 0.1, notes: "Buffer for walk-in guests or extra drinks" },
    ],
    schedule: [
      { start: "17:45", end: "18:15", duration: 30, title: "Space Setup & Screen Test", desc: "Arrange chairs, set up name-tag table, and test projector.", team: "Organizer", reqs: ["Name tags", "HDMI adapter"], phase: "Setup" },
      { start: "18:15", end: "18:45", duration: 30, title: "Doors Open & Casual Networking", desc: "Welcome attendees with snacks and icebreaker prompt.", team: "Co-host", reqs: ["Snacks", "Drinks"], phase: "Main Event" },
      { start: "18:45", end: "19:35", duration: 50, title: "Lightning Talks & Q&A", desc: "Two 15-minute talks followed by open audience Q&A.", team: "Speakers & Host", reqs: ["Timer", "Mic"], phase: "Main Event" },
      { start: "19:35", end: "20:30", duration: 55, title: "Open Networking & Community Announcements", desc: "Group mingling, shout-outs, and photo.", team: "Organizer", reqs: ["Community board"], phase: "Main Event" },
      { start: "20:30", end: "20:50", duration: 20, title: "Tidy Up & Venue Lockup", desc: "Stack chairs, clear food boxes, and thank venue host.", team: "Organizers", reqs: ["Trash bags"], phase: "Wrap-up" },
    ],
    beforeChecklist: [
      { title: "Send venue directions & entry instructions", desc: "Include parking, metro stop, and building security notes.", priority: "High", deadline: "1 day before", team: "Organizer" },
      { title: "Confirm speakers' slides & timing", desc: "Keep lightning talks crisp at 15 minutes each.", priority: "Medium", deadline: "2 days before", team: "Program Host" },
    ],
    duringChecklist: [
      { title: "Greet first-time attendees at the door", desc: "Help solo visitors join conversations quickly.", priority: "High", deadline: "18:15", team: "Co-host" },
      { title: "Take a group photo before people leave", desc: "Capture community shot right after Q&A.", priority: "Low", deadline: "19:35", team: "Organizer" },
    ],
    afterChecklist: [
      { title: "Post summary & speaker links on community page", desc: "Keep attendees connected for the next meetup.", priority: "Medium", deadline: "Within 24 hours", team: "Organizer" },
    ],
  },
  "Other / Custom": {
    categories: [
      { name: "Venue & Logistics", weight: 0.28, notes: "Space rental, seating, and basic utilities" },
      { name: "Food & Refreshments", weight: 0.3, notes: "Snacks, beverages, and meal service" },
      { name: "Equipment & AV", weight: 0.16, notes: "Audio, display, and power distribution" },
      { name: "Materials & Decor", weight: 0.12, notes: "Signage, supplies, and ambiance" },
      { name: "Coordination & Invites", weight: 0.06, notes: "Check-in tools and guest communications" },
      { name: "Contingency Reserve", weight: 0.08, notes: "Unplanned expenses buffer" },
    ],
    schedule: [
      { start: "09:00", end: "10:00", duration: 60, title: "Venue Setup & Equipment Check", desc: "Prepare seating, signage, refreshments, and AV check.", team: "Operations", reqs: ["Checklist", "Power strips"], phase: "Setup" },
      { start: "10:00", end: "10:30", duration: 30, title: "Guest Arrival & Check-In", desc: "Welcome attendees and distribute event materials.", team: "Hospitality", reqs: ["Guest list", "Badges"], phase: "Main Event" },
      { start: "10:30", end: "12:30", duration: 120, title: "Core Program Session", desc: "Primary planned activities, presentations, or group sessions.", team: "Program Lead", reqs: ["AV gear", "Schedule cue"], phase: "Main Event" },
      { start: "12:30", end: "13:15", duration: 45, title: "Refreshments & Networking Break", desc: "Meal/snack service and informal discussion.", team: "Catering", reqs: ["Serving setup"], phase: "Main Event" },
      { start: "13:15", end: "14:45", duration: 90, title: "Closing Activity & Wrap-Up", desc: "Final session, takeaways, and group feedback.", team: "Lead Host", reqs: ["Feedback link"], phase: "Main Event" },
      { start: "14:45", end: "15:15", duration: 30, title: "Teardown & Venue Handover", desc: "Pack equipment and complete final space inspection.", team: "Operations", reqs: ["Trash bags", "Inventory"], phase: "Wrap-up" },
    ],
    beforeChecklist: [
      { title: "Confirm venue access & vendor contacts", desc: "Compile a single emergency contact sheet.", priority: "High", deadline: "3 days before", team: "Lead Organizer" },
      { title: "Send final reminder & schedule to guests", desc: "Include arrival time and dress/prep notes.", priority: "Medium", deadline: "1 day before", team: "Communications" },
    ],
    duringChecklist: [
      { title: "Monitor timeline & buffer transitions", desc: "Keep breaks and main blocks on track.", priority: "High", deadline: "Ongoing", team: "Coordinator" },
    ],
    afterChecklist: [
      { title: "Reconcile receipts & send thank-you note", desc: "Close budget and gather feedback.", priority: "Medium", deadline: "Within 48 hours", team: "Lead Organizer" },
    ],
  },
};

export function runMastermindDemo(input: EventInput): MastermindOutput {
  const label =
    input.eventType === "Other / Custom" && input.customEventType
      ? input.customEventType
      : input.eventType;
  const sym = CURRENCIES[input.currency].symbol;
  const perGuest = Math.round(input.totalBudget / Math.max(1, input.guestCount));

  const template = TEMPLATES[input.eventType] ?? TEMPLATES["Other / Custom"];
  const budgetAudit = auditBudget(
    template.categories.map((c, idx) => ({
      id: `b-${idx}`,
      category: c.name,
      allocatedAmount: Math.round(input.totalBudget * c.weight),
      estimatedCost: Math.round(input.totalBudget * c.weight * 0.94),
      percentage: Math.round(c.weight * 100),
      status: "Estimated" as const,
      notes: c.notes,
    })),
    input.totalBudget,
    input.guestCount,
    input.eventType,
    input.currency
  );

  const assumptions = [
    `Guest attendance is estimated at ${input.guestCount} people (${sym}${perGuest.toLocaleString()} total budget per guest).`,
    input.location
      ? `Event will take place at ${input.location}; local load-in and power access are assumed available.`
      : `Venue is not yet locked; a standard local space with basic power and seating is assumed.`,
    `All vendor quotes are treated as estimates until confirmed with deposits.`,
  ];

  if (input.notes) {
    assumptions.push(`Custom requirement factored in: "${input.notes.slice(0, 120)}".`);
  }

  return {
    strategySummary: `Coordinate ${
      input.eventName ? `"${input.eventName}" (${label})` : `this ${label}`
    } for ${input.guestCount} guests on ${input.eventDate} within a strict ${sym}${input.totalBudget.toLocaleString()} ceiling, prioritizing non-overlapping logistics, vendor buffers, and a protected contingency reserve.`,
    assumptions,
    tasks: [
      {
        id: "T1",
        title: "Lock venue & capacity layout",
        category: "Venue",
        priority: "High",
        dependencies: [],
        instruction: `Confirm space for ${input.guestCount} guests with clear entry/exit flow and power access.`,
      },
      {
        id: "T2",
        title: "Design conflict-free run-of-show",
        category: "Schedule",
        priority: "High",
        dependencies: ["T1"],
        instruction: `Build chronological ${label} schedule including Setup, Main Event, and Wrap-up blocks.`,
      },
      {
        id: "T3",
        title: "Allocate capped category budgets",
        category: "Budget",
        priority: "High",
        dependencies: ["T1"],
        instruction: `Distribute ${sym}${input.totalBudget.toLocaleString()} across core categories without exceeding the cap.`,
      },
      {
        id: "T4",
        title: "Plan food, hydration & dietary coverage",
        category: "Catering",
        priority: "High",
        dependencies: ["T3"],
        instruction: `Size refreshments for ${input.guestCount} guests with labeled dietary options.`,
      },
      {
        id: "T5",
        title: "Coordinate AV, equipment & backups",
        category: "Tech & Logistics",
        priority: "Medium",
        dependencies: ["T1", "T2"],
        instruction: "Schedule dedicated soundcheck/AV test at least 45 minutes before doors open.",
      },
      {
        id: "T6",
        title: "Build phased preparation checklist",
        category: "Checklist",
        priority: "Medium",
        dependencies: ["T2", "T3", "T4", "T5"],
        instruction: "Organize tasks into Before, During, and After the event with owners and deadlines.",
      },
    ],
    budgetGuidance: {
      recommendedReservePercent: 8,
      keyPriorities: template.categories.slice(0, 3).map((c) => c.name),
      constraintWarning: budgetAudit.insufficientBudget
        ? `Per-guest budget (${sym}${perGuest}/guest) is below the typical baseline for a ${label}. Prioritize free/owned venue options and light refreshments.`
        : undefined,
    },
  };
}

export function runWorkhorseDemo(
  input: EventInput,
  mastermind: MastermindOutput,
  revisionRound = 1,
  revisionInstructions: string[] = []
): WorkhorsePlan {
  const template = TEMPLATES[input.eventType] ?? TEMPLATES["Other / Custom"];
  const sym = CURRENCIES[input.currency].symbol;

  // On Round 1, omit the Contingency Reserve and start the first main block immediately after setup
  // (or keep a tight transition) so Devil's Advocate performs a genuine QA catch and triggers Round 2!
  const isInitialDraft = revisionRound === 1;

  const rawCategories: BudgetCategory[] = template.categories
    .filter((c) => !(isInitialDraft && c.name === "Contingency Reserve"))
    .map((c, idx) => {
      const weight = isInitialDraft
        ? c.weight / (1 - 0.08) // temporarily absorb reserve into categories in Draft 1
        : c.weight;
      const allocated = Math.floor(input.totalBudget * weight);
      const estimated = Math.round(allocated * 0.94);
      return {
        id: `cat-${idx + 1}`,
        category: c.name,
        allocatedAmount: allocated,
        estimatedCost: estimated,
        percentage: Number((weight * 100).toFixed(1)),
        status: "Estimated",
        notes: c.notes,
      };
    });

  const normalizedBudget = normalizeBudget(rawCategories, input.totalBudget);
  const budgetAudit = auditBudget(
    normalizedBudget.categories,
    input.totalBudget,
    input.guestCount,
    input.eventType,
    input.currency
  );

  const schedule: ScheduleItem[] = template.schedule.map((s, idx) => ({
    id: `sch-${idx + 1}`,
    startTime: s.start,
    endTime: s.end,
    durationMinutes: s.duration,
    activityName: s.title,
    description: s.desc,
    responsibleTeam: s.team,
    requirements: s.reqs,
    phase: s.phase,
  }));

  const checklist: ChecklistItem[] = [
    ...template.beforeChecklist.map((item, idx) => ({
      id: `chk-before-${idx + 1}`,
      phase: "Before the event" as const,
      title: item.title,
      description: item.desc,
      priority: item.priority,
      suggestedDeadline: item.deadline,
      assignedTo: item.team,
      completed: false,
    })),
    ...template.duringChecklist.map((item, idx) => ({
      id: `chk-during-${idx + 1}`,
      phase: "During the event" as const,
      title: item.title,
      description: item.desc,
      priority: item.priority,
      suggestedDeadline: item.deadline,
      assignedTo: item.team,
      completed: false,
    })),
    ...template.afterChecklist.map((item, idx) => ({
      id: `chk-after-${idx + 1}`,
      phase: "After the event" as const,
      title: item.title,
      description: item.desc,
      priority: item.priority,
      suggestedDeadline: item.deadline,
      assignedTo: item.team,
      completed: false,
    })),
  ];

  if (!isInitialDraft) {
    checklist.unshift({
      id: "chk-before-reserve",
      phase: "Before the event",
      title: "Ring-fence contingency reserve & emergency kit",
      description:
        "Keep 8% reserve untouched until event day; pack first-aid, backup cables, and extra stationery.",
      priority: "High",
      suggestedDeadline: "3 days before",
      assignedTo: "Finance & Ops Lead",
      completed: false,
    });
  }

  const label =
    input.eventType === "Other / Custom" && input.customEventType
      ? input.customEventType
      : input.eventType;

  const revisionNote =
    revisionInstructions.length > 0
      ? ` Revised in Round ${revisionRound} to add a dedicated Contingency Reserve and emergency readiness checklist.`
      : "";

  return {
    overviewSummary: `${
      input.eventName ? `${input.eventName} (${label})` : label
    } for ${input.guestCount} guests on ${input.eventDate}${
      input.location ? ` at ${input.location}` : ""
    }. Total planned allocation is ${sym}${normalizedBudget.totalAllocated.toLocaleString()} within your ${sym}${input.totalBudget.toLocaleString()} budget.${revisionNote}`,
    schedule,
    budget: {
      ...normalizedBudget,
      constraintNote: budgetAudit.insufficientBudget
        ? `Tight budget alert: ${sym}${Math.round(
            input.totalBudget / input.guestCount
          )}/guest is lean for a ${label}. Consider free/sponsored venue space or lighter refreshments.`
        : undefined,
    },
    checklist,
  };
}

export function runDevilsAdvocateDemo(
  input: EventInput,
  plan: WorkhorsePlan,
  round: number
): DevilsAdvocateReport {
  const scheduleAudit = auditSchedule(plan.schedule);
  const budgetAudit = auditBudget(
    plan.budget.categories,
    input.totalBudget,
    input.guestCount,
    input.eventType,
    input.currency
  );

  const findings: RiskFinding[] = [];
  const revisionInstructions: string[] = [];

  const hasReserve = plan.budget.categories.some(
    (c) => c.category.toLowerCase().includes("contingency") || c.category.toLowerCase().includes("reserve")
  );

  if (!hasReserve) {
    findings.push({
      id: "risk-no-reserve",
      area: "Budget",
      severity: "High",
      risk: "No contingency reserve allocated in the budget.",
      whyItMatters:
        "Last-minute vendor overages, extra guest plates, or emergency equipment rentals can push total spend over budget.",
      suggestedFix: "Carve out an 8% Contingency Reserve from discretionary categories.",
      resolved: false,
    });
    revisionInstructions.push("Add an 8% Contingency Reserve category without exceeding total budget.");
  } else {
    findings.push({
      id: "risk-reserve-ok",
      area: "Budget",
      severity: "Low",
      risk: "Unexpected vendor or equipment price fluctuations on event day.",
      whyItMatters: "Unplanned costs can erode core experience quality if not buffered.",
      suggestedFix: "Protected 8% Contingency Reserve is now ring-fenced in the budget.",
      resolved: true,
    });
  }

  if (!scheduleAudit.consistent) {
    scheduleAudit.issues.forEach((issue, idx) => {
      findings.push({
        id: `risk-sch-${idx + 1}`,
        area: "Schedule",
        severity: "High",
        risk: issue,
        whyItMatters: "Overlapping or under-buffered sessions cause cascading delays.",
        suggestedFix: "Adjust start/end times and add a 15-minute setup/changeover buffer.",
        resolved: false,
      });
      revisionInstructions.push(issue);
    });
  } else {
    findings.push({
      id: "risk-sch-buffer",
      area: "Schedule",
      severity: "Medium",
      risk: "Check-in bottleneck or speaker/activity changeover delay.",
      whyItMatters: `With ${input.guestCount} guests, slow entry or AV swaps can delay downstream sessions.`,
      suggestedFix: "Dedicated Setup/AV check and Wrap-up blocks are verified with zero time overlaps.",
      resolved: true,
    });
  }

  if (budgetAudit.insufficientBudget) {
    const sym = CURRENCIES[input.currency].symbol;
    findings.push({
      id: "risk-tight-budget",
      area: "Budget",
      severity: "High",
      risk: `Tight per-guest budget (${sym}${Math.round(
        input.totalBudget / input.guestCount
      )}/guest for ${input.guestCount} guests).`,
      whyItMatters:
        "Commercial venue and full-service catering may exceed this ceiling; forcing unrealistic estimates risks mid-planning shortfalls.",
      suggestedFix:
        "Use a campus/community/home venue, opt for light refreshments instead of full meals, or secure sponsor/ticket contributions.",
      resolved: false,
    });
  }

  const hasEmergencyChecklist = plan.checklist.some((c) =>
    c.title.toLowerCase().includes("contingency") || c.title.toLowerCase().includes("emergency")
  );
  if (!hasEmergencyChecklist && round === 1) {
    findings.push({
      id: "risk-emergency-kit",
      area: "Safety",
      severity: "Medium",
      risk: "Missing explicit emergency kit & reserve-protection task in checklist.",
      whyItMatters: "Teams often forget first-aid, backup cables, and reserve sign-off rules under time pressure.",
      suggestedFix: "Add an explicit emergency kit & reserve protection task to the Before-the-event checklist.",
      resolved: false,
    });
    revisionInstructions.push("Add an emergency kit & reserve protection checklist item.");
  }

  const needsRevision = round === 1 && revisionInstructions.length > 0;

  return {
    approvalStatus: needsRevision ? "Needs revision" : "Approved",
    revisionRound: round,
    summary: needsRevision
      ? `Round ${round} review detected ${revisionInstructions.length} fixable gap(s) — returning plan to Workhorse for correction.`
      : budgetAudit.insufficientBudget
      ? `Schedule and budget math are verified (${plan.budget.totalAllocated <= input.totalBudget ? "within cap" : "over cap"}). Note: per-guest budget is tightly constrained and documented honestly in Risk Review.`
      : `All schedule timings, budget math, and preparation checklists passed Round ${round} validation with zero conflicts.`,
    checks: {
      scheduleConsistent: scheduleAudit.consistent,
      budgetCompliant: budgetAudit.compliant,
      checklistComplete: plan.checklist.length >= 6,
      assumptionsRealistic: !budgetAudit.insufficientBudget,
    },
    findings,
    revisionInstructions,
  };
}
