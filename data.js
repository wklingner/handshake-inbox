// Everything here is invented: the student, the recruiters and the employers.
const STUDENT = { firstName: "Jordan" };

// A topic is a name plus the phrases that count as a mention of it.
// Matching ignores case and only matches whole words (see matcher.js).
const TOPICS = {
  "AI engineering": ["ai engineer", "ai engineering", "ai", "machine learning", "ml", "computer vision", "deep learning", "llm"],
  "Healthcare": ["healthcare", "surgical", "surgery", "surgeons", "clinical", "hospital", "hospitals", "medical", "patient", "patients"],
  "Robotics": ["robotics", "robot", "robots", "robotic"],
  "Software engineering": ["software engineer", "software engineering", "software engineers", "backend", "frontend", "full-stack"],
  "Quantum": ["quantum"],
  "Research": ["research", "researchers", "lab"],
  "Data science": ["data science", "data scientist", "data analyst", "analytics"],
  "Sales": ["sales", "account executive", "business development"],
  "Teaching": ["teaching", "teach", "instructor", "instructors", "tutor", "tutors"],
  "Marketing": ["marketing", "brand ambassador", "brand ambassadors", "social media"],
  "Finance": ["finance", "banking", "wealth management"],
};

const DEFAULT_SETTINGS = {
  show: ["AI engineering", "Healthcare"],
  hide: ["Sales"],
  mode: "any", // "any" topic or "all" topics
};

// Newest first.
const MESSAGES = [
  { id: 1, name: "Marisol Tran", role: "Camp Staffing Manager", company: "Brightpath Camps", date: "Dec 23", day: "Wed, Dec 23", time: "9:14am", unread: true,
    body: ["Quick follow-up on our summer instructor positions!", "We're looking for friendly students to teach coding and game design to kids ages 7 to 17. Housing is included at some locations."],
    card: { kind: "Education", title: "Summer Camp Instructor", meta: "Seasonal · Multiple locations" } },
  { id: 2, name: "Priya Raman", role: "University Recruiter", company: "Suturion Robotics", date: "Dec 22", day: "Tue, Dec 22", time: "11:02am", unread: true,
    body: ["Your mix of coursework caught my eye. Our **perception team** builds computer vision that helps surgeons see tissue boundaries during minimally invasive surgery.", "We're hiring interns who like working between disciplines: you'd train models with our engineers and watch procedures with our clinical staff.", "Would you be open to a 20-minute call in January?"],
    card: { kind: "Medical Devices", title: "AI Engineer Intern, Surgical Vision", meta: "Internship · Hybrid" } },
  { id: 3, name: "Owen Castellan", role: "Early Careers Recruiter", company: "Maison Verel", date: "Dec 18", day: "Fri, Dec 18", time: "2:40pm", unread: true,
    body: ["Want to see an idea become a reality? Join our student brand challenge and pitch a new skincare launch to our marketing leads.", "Teams of three, no experience needed."],
    card: { kind: "Consumer Goods", title: "Student Brand Challenge", meta: "Feb 9 · Virtual" } },
  { id: 4, name: "Dana Whitlock", role: "Campus Recruiter", company: "Halden Systems", date: "Dec 14", day: "Mon, Dec 14", time: "5:09am", unread: true,
    body: ["Quick reminder about **Halden's Technology Sales event on January 14**!", "Come tackle a client challenge, meet early-career sellers and get your questions answered about Technology Sales."],
    card: { kind: "Information Technology", title: "Technology Sales at Halden", meta: "Thu, Jan 14 · Virtual" } },
  { id: 5, name: "Theo Lindqvist", role: "Campus Recruiter", company: "Halden Systems", date: "Dec 11", day: "Fri, Dec 11", time: "10:21am", unread: true,
    body: ["A quick reminder about our **AI in Practice** workshop. You'll build a small LLM app with our engineers and leave with something for your portfolio.", "Spots are first come, first served."],
    card: { kind: "Information Technology", title: "AI in Practice: Student Workshop", meta: "Wed, Jan 20 · Virtual" } },
  { id: 6, name: "Ines Okafor", role: "Campus Recruiter", company: "Halden Systems", date: "Dec 9", day: "Wed, Dec 9", time: "8:47am", unread: false,
    body: ["Just following up on the Halden Quantum Challenge. Registration closes soon!", "It's a beginner-friendly weekend of quantum circuits and puzzles."],
    card: { kind: "Information Technology", title: "Halden Quantum Challenge", meta: "Jan 23–24 · Virtual" } },
  { id: 7, name: "Caleb Nwosu", role: "Talent Partner", company: "Ledgerline Capital", date: "Dec 8", day: "Tue, Dec 8", time: "1:15pm", unread: true,
    body: ["Curious about a career in wealth management? Our sophomore program pairs you with an advisor for eight weeks.", "Applications close January 31."],
    card: { kind: "Financial Services", title: "Wealth Management Summer Analyst", meta: "Internship · On-site" } },
  { id: 8, name: "Hana Bergström", role: "Lab Manager", company: "Northgate Medical Institute", date: "Dec 4", day: "Fri, Dec 4", time: "3:33pm", unread: true,
    body: ["Our imaging lab is looking for a student research assistant to help label scans and test machine learning models that flag early signs of disease.", "You'd work with both radiologists and engineers. Python is a plus."],
    card: { kind: "Hospital & Research", title: "Research Assistant, Medical Imaging AI", meta: "Part-time · On-site" } },
  { id: 9, name: "Gus Fairweather", role: "Regional Lead", company: "VoltPop Energy", date: "Dec 3", day: "Thu, Dec 3", time: "12:00pm", unread: true,
    body: ["Free drinks AND a paycheck? We're hiring brand ambassadors on your campus!", "Set your own hours, hand out samples and grow our social media."],
    card: { kind: "Food & Beverage", title: "Campus Brand Ambassador", meta: "Part-time · Your campus" } },
  { id: 10, name: "Renata Solis", role: "Technical Recruiter", company: "Parcelwise", date: "Dec 2", day: "Wed, Dec 2", time: "9:55am", unread: false,
    body: ["We're growing our platform team and looking for software engineers who enjoy backend work at scale.", "Our internship runs twelve weeks and every intern ships to production."],
    card: { kind: "Logistics", title: "Software Engineer Intern", meta: "Internship · Remote" } },
  { id: 11, name: "Malik Abernathy", role: "Growth Recruiter", company: "Cortexa AI", date: "Dec 1", day: "Tue, Dec 1", time: "7:30am", unread: true,
    body: ["Love AI? Come sell it! We're hiring sales development interns to bring our AI scheduling tool to small businesses.", "Base plus commission."],
    card: { kind: "Software", title: "AI Sales Development Intern", meta: "Internship · Remote" } },
  { id: 12, name: "Yuki Hartmann", role: "Program Coordinator", company: "Lakeshore Health", date: "Nov 24", day: "Tue, Nov 24", time: "4:18pm", unread: true,
    body: ["Our volunteer program places students in patient support roles across three hospitals.", "It's a good way to see how care teams work day to day."],
    card: { kind: "Healthcare", title: "Patient Support Volunteer", meta: "Volunteer · On-site" } },
  { id: 13, name: "Bram Delacroix", role: "Recruiter", company: "Gearloom", date: "Nov 19", day: "Thu, Nov 19", time: "10:10am", unread: false,
    body: ["We build warehouse robots and we're looking for robotics interns who like getting hardware and code to agree.", "Tell me about a project you've built!"],
    card: { kind: "Manufacturing", title: "Robotics Intern", meta: "Internship · On-site" } },
  { id: 14, name: "Simone Achterberg", role: "Tutoring Lead", company: "Stepwise Learning", date: "Nov 12", day: "Thu, Nov 12", time: "6:05pm", unread: false, archived: true,
    body: ["We're hiring online tutors for the spring. Pick your subjects and your hours."],
    card: { kind: "Education", title: "Online Math Tutor", meta: "Part-time · Remote" } },
];
