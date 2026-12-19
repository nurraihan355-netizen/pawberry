/* =========================================================
   PAWBERRY - DATA FILE
   This file holds all the starting information for the website
   (pets, people, shelters, applications and so on).

   The website has no server. Everything is saved in the
   browser using "localStorage". The first time the website
   opens, the starting data below is copied into localStorage.
   After that, every change (new pet, approved application...)
   is saved there, so it is still there after a page refresh.

   To start again with fresh data, go to
   Admin > Settings > "Reset all demo data".
   ========================================================= */

const databaseStorageName = "pawberryDatabase";
const signedInUserStorageName = "pawberryCurrentUserId";

/* ---------- Starting data ---------- */
function createStartingData() {
  return {
    users: [
      { id: "user-maya", firstName: "Maya", lastName: "Rivera", email: "maya.rivera@email.com", password: "password123", role: "adopter", phone: "(512) 555-0142", address: "1204 Willow St, Austin, TX", joinedDate: "2026-01-14", status: "Active", savedPetIds: ["luna", "clover", "biscuit-and-pip"], matchAnswers: null, lastActive: "Today" },
      { id: "user-sara", firstName: "Sara", lastName: "Mahmud", email: "sara@austinpaws.org", password: "password123", role: "staff", jobTitle: "Shelter Manager", shelterId: "austin-paws", joinedDate: "2025-03-02", status: "Active", lastActive: "Today" },
      { id: "user-olivia", firstName: "Olivia", lastName: "Chen", email: "olivia@pawberry.com", password: "password123", role: "admin", jobTitle: "Platform Administrator", joinedDate: "2025-01-10", status: "Active", lastActive: "Today" },
      { id: "user-emma", firstName: "Emma", lastName: "Thompson", email: "emma.t@email.com", password: "password123", role: "adopter", joinedDate: "2025-06-12", status: "Active", lastActive: "2 days ago" },
      { id: "user-liam", firstName: "Liam", lastName: "Carter", email: "liam.c@email.com", password: "password123", role: "adopter", joinedDate: "2025-06-09", status: "Active", lastActive: "Yesterday" },
      { id: "user-noah", firstName: "Noah", lastName: "Williams", email: "noah.w@email.com", password: "password123", role: "adopter", joinedDate: "2025-04-28", status: "Suspended", lastActive: "3 weeks ago" },
      { id: "user-sophia", firstName: "Sophia", lastName: "Bennett", email: "sophia.b@email.com", password: "password123", role: "adopter", joinedDate: "2025-03-19", status: "Active", lastActive: "Today" },
      { id: "user-maya-rodriguez", firstName: "Maya", lastName: "Rodriguez", email: "maya@greenwood.org", password: "password123", role: "staff", jobTitle: "Shelter Manager", shelterId: "greenwood", joinedDate: "2025-05-02", status: "Active", lastActive: "Today" },
      { id: "user-theo", firstName: "Theo", lastName: "Morgan", email: "theo@happypaws.org", password: "password123", role: "staff", jobTitle: "Care Coordinator", shelterId: "greenwood", joinedDate: "2025-05-20", status: "Active", lastActive: "Yesterday" },
      { id: "user-nina", firstName: "Nina", lastName: "Patel", email: "nina@oakridge.org", password: "password123", role: "staff", jobTitle: "Adoption Officer", shelterId: "oakridge", joinedDate: "2025-06-01", status: "Active", lastActive: "Today" },
      { id: "user-james", firstName: "James", lastName: "Liu", email: "james@secondchance.org", password: "password123", role: "staff", jobTitle: "Veterinary Liaison", shelterId: "second-chance", joinedDate: "2025-02-11", status: "Inactive", lastActive: "2 months ago" },
      { id: "user-avery", firstName: "Avery", lastName: "Woods", email: "avery@safetails.org", password: "password123", role: "staff", jobTitle: "Care Coordinator", shelterId: "safe-tails", joinedDate: "2025-04-15", status: "Active", lastActive: "Today" }
    ],

    shelters: [
      { id: "austin-paws", name: "Austin Paws Rescue", city: "Austin, TX", email: "hello@austinpaws.org", phone: "(512) 555-0100", address: "800 Lakeshore Blvd, Austin, TX", hours: "Tue–Sun, 9:00 AM – 6:00 PM", capacity: 50, availablePets: 34, about: "A friendly neighbourhood rescue with meet-and-greets Tuesday to Sunday.", status: "Active", partnerSince: "January 2024" },
      { id: "greenwood", name: "Greenwood Rescue Center", city: "Portland, OR", email: "hello@greenwood.org", phone: "(503) 555-0142", address: "1427 Willow Avenue, Portland, OR", hours: "Mon–Sat, 8:00 AM – 6:00 PM", capacity: 60, availablePets: 42, about: "Providing safe, compassionate care and thoughtful matches for every animal in our care.", status: "Active", partnerSince: "March 2022" },
      { id: "happy-paws", name: "Happy Paws Haven", city: "Seattle, WA", email: "care@happypaws.org", phone: "(206) 555-0177", address: "55 Harbor Way, Seattle, WA", hours: "Mon–Fri, 9:00 AM – 5:00 PM", capacity: 45, availablePets: 36, about: "A cosy haven for cats, dogs and small pets waiting for families.", status: "Active", partnerSince: "June 2022" },
      { id: "oakridge", name: "Oakridge Animal Shelter", city: "Denver, CO", email: "team@oakridge.org", phone: "(303) 555-0120", address: "212 Oak Ridge Rd, Denver, CO", hours: "Daily, 10:00 AM – 6:00 PM", capacity: 40, availablePets: 28, about: "Community shelter focused on senior pets and long-stay residents.", status: "Active", partnerSince: "October 2022" },
      { id: "second-chance", name: "Second Chance Collective", city: "Austin, TX", email: "hello@secondchance.org", phone: "(512) 555-0188", address: "17 Riverside Dr, Austin, TX", hours: "Wed–Sun, 11:00 AM – 7:00 PM", capacity: 35, availablePets: 31, about: "Volunteer-run rescue giving second chances to dogs and cats.", status: "Active", partnerSince: "February 2023" },
      { id: "willow-creek", name: "Willow Creek Rescue", city: "Boston, MA", email: "adopt@willowcreek.org", phone: "(617) 555-0133", address: "9 Willow Creek Ln, Boston, MA", hours: "Sat–Sun, 10:00 AM – 4:00 PM", capacity: 30, availablePets: 24, about: "Small weekend rescue run by local families.", status: "Inactive", partnerSince: "May 2023" },
      { id: "safe-tails", name: "Safe Tails Society", city: "Chicago, IL", email: "info@safetails.org", phone: "(312) 555-0166", address: "400 Lake St, Chicago, IL", hours: "Mon–Sat, 9:00 AM – 6:00 PM", capacity: 55, availablePets: 39, about: "Newly verified partner specialising in boarding and foster care.", status: "Active", partnerSince: "November 2026" }
    ],

    pets: [
      {
        id: "milo", name: "Milo", species: "Dog", breed: "Golden retriever", ageText: "2 years", ageGroup: "Young", sex: "Boy", size: "Large", weight: "29 kg",
        shelterId: "austin-paws", location: "Austin, TX", distance: 3, tagline: "Professional cuddle buddy", status: "Ready to adopt",
        photo: "images/milo.jpg", extraPhotos: ["images/dog-and-cat.jpg"], fee: 150,
        about: "Milo is a gentle two-year-old golden who believes every lap is his lap. He walks nicely on a leash, knows sit, down and paw, and is happiest with a family who loves weekend strolls and lazy evenings. He came to us when his family moved overseas.",
        personality: ["Affectionate", "Playful"], personalityTags: ["Affectionate", "Playful", "Good with kids", "Cat-curious"],
        goodWith: ["Children", "Other dogs", "Cats"], goodWithText: "Kids, dogs, calm cats",
        traits: { Energy: 6, Affection: 9, Independence: 3, Trainability: 8 },
        healthTags: ["Neutered", "Microchipped", "Vet checked"],
        vaccinations: [
          { name: "Rabies", given: "2026-03-14", nextDue: "2027-03-14", by: "Dr. Noor" },
          { name: "DHPP (distemper combo)", given: "2026-03-14", nextDue: "2027-03-14", by: "Dr. Noor" },
          { name: "Bordetella", given: "2026-01-20", nextDue: "2027-01-20", by: "Dr. Noor" }
        ],
        medications: [
          { name: "Carprofen", instructions: "Joint support, give with food", dose: "60 mg", when: "Morning", course: "Until 30 Nov", status: "Active" },
          { name: "Ear drops", instructions: "Left ear only", dose: "4 drops", when: "Evening", course: "Ends 18 Nov", status: "Active" },
          { name: "Flea and tick", instructions: "Monthly spot-on", dose: "1 pipette", when: "1st of month", course: "Ongoing", status: "Due soon" }
        ],
        foodPlan: [
          { meal: "Breakfast", time: "8:00", portion: "1.5 cups", food: "Salmon kibble" },
          { meal: "Lunch snack", time: "12:30", portion: "1/2 cup", food: "Salmon kibble" },
          { meal: "Dinner", time: "17:30", portion: "1.5 cups", food: "Salmon kibble" }
        ],
        allergies: "Chicken-free diet · avoids rawhide", waterAndTreats: "Fresh water always · 2 small treats a day",
        exercise: [
          { time: "7:30", activity: "Morning walk", description: "Loose lead practice, avoid busy dog runs", length: "30 min" },
          { time: "11:00", activity: "Yard play", description: "Fetch and tug", length: "45 min" },
          { time: "15:00", activity: "Puzzle feeder", description: "Indoor enrichment", length: "20 min" },
          { time: "18:30", activity: "Evening stroll", description: "Gentle, low-key last walk", length: "20 min" }
        ],
        microchip: "985 112 004 563 221", arrived: "2026-09-02", spayedOrNeutered: "Yes", kennel: "D-04", assignedTo: "Sara M.",
        staffNotes: "Pulls on the lead near other dogs. Settles quickly once he knows you. Loves fetch in the yard.",
        healthStatus: "Healthy & happy", joinedFamily: "Jun 2024"
      },
      {
        id: "luna", name: "Luna", species: "Cat", breed: "Domestic shorthair", ageText: "1 year", ageGroup: "Young", sex: "Girl", size: "Small", weight: "4 kg",
        shelterId: "austin-paws", location: "Austin, TX", distance: 5, tagline: "A little shy, a lot of love", status: "Ready to adopt",
        photo: "images/luna.jpg", extraPhotos: ["images/luna-shorthair.jpg"], fee: 90,
        about: "Luna is a quiet, curious young cat who warms up slowly and then never leaves your side. She loves sunny windowsills, feather toys and a calm home.",
        personality: ["Calm", "Affectionate"], personalityTags: ["Calm", "Affectionate", "Indoor cat"],
        goodWith: ["Children", "Cats"], goodWithText: "Older kids, calm cats",
        traits: { Energy: 4, Affection: 8, Independence: 6, Trainability: 5 },
        healthTags: ["Spayed", "Microchipped", "Vet checked"],
        vaccinations: [{ name: "FVRCP", given: "2026-08-08", nextDue: "2026-11-08", by: "Dr. Noor" }],
        medications: [], foodPlan: [{ meal: "Breakfast", time: "8:15", portion: "1/3 cup", food: "Wet food" }, { meal: "Dinner", time: "17:00", portion: "1/3 cup", food: "Wet food" }],
        allergies: "None known", waterAndTreats: "Fresh water always", exercise: [{ time: "14:00", activity: "Playroom time", description: "Feather wand and tunnel", length: "20 min" }],
        microchip: "985 112 004 563 334", arrived: "2026-07-11", spayedOrNeutered: "Yes", kennel: "C-02", assignedTo: "Imran K.",
        staffNotes: "Hides for the first hour with new people. Treats help!", healthStatus: "Vaccination due", joinedFamily: "Mar 2023"
      },
      {
        id: "clover", name: "Clover", species: "Rabbit", breed: "Holland lop", ageText: "8 months", ageGroup: "Baby", sex: "Girl", size: "Small", weight: "1.6 kg",
        shelterId: "austin-paws", location: "Round Rock, TX", distance: 12, tagline: "Small ears. Big personality.", status: "Ready to adopt",
        photo: "images/clover.jpg", extraPhotos: [], fee: 60,
        about: "Clover is a confident little lop who loves to binky around the room and nibble fresh greens. She is litter trained and enjoys gentle chin scratches.",
        personality: ["Curious", "Playful"], personalityTags: ["Curious", "Playful", "Litter trained"],
        goodWith: ["Children"], goodWithText: "Gentle kids",
        traits: { Energy: 7, Affection: 6, Independence: 6, Trainability: 6 },
        healthTags: ["Spayed", "Vet checked"],
        vaccinations: [{ name: "RHDV2", given: "2026-09-20", nextDue: "2027-09-20", by: "Dr. Aziz" }],
        medications: [{ name: "Antibiotic", instructions: "Mild eye infection", dose: "0.5 ml", when: "Morning", course: "Ends 20 Nov", status: "Active" }],
        foodPlan: [{ meal: "Morning", time: "8:30", portion: "Unlimited", food: "Hay, pellets and greens" }],
        allergies: "None known", waterAndTreats: "Fresh water always", exercise: [{ time: "10:00", activity: "Free roam", description: "Rabbit-proofed playroom", length: "60 min" }],
        microchip: "Not chipped", arrived: "2026-10-01", spayedOrNeutered: "Yes", kennel: "S-01", assignedTo: "Sara M.",
        staffNotes: "Loves cilantro. Do not lift by the body without support.", healthStatus: "Healthy & happy", joinedFamily: "Oct 2026"
      },
      {
        id: "biscuit-and-pip", name: "Biscuit & Pip", species: "Dog", breed: "Retriever + tabby", ageText: "Bonded pair", ageGroup: "Adult", sex: "Boy", size: "Medium", weight: "22 kg + 5 kg",
        shelterId: "austin-paws", location: "Austin, TX", distance: 3, tagline: "Best friends — adopt together", status: "Ready to adopt",
        photo: "images/biscuit-and-pip.jpg", extraPhotos: ["images/dog-and-cat.jpg"], fee: 200,
        about: "Biscuit the retriever and Pip the tabby grew up together and do everything as a team. They need a home that can take both of them.",
        personality: ["Affectionate", "Calm"], personalityTags: ["Bonded pair", "Affectionate", "Calm"],
        goodWith: ["Children", "Other dogs", "Cats"], goodWithText: "Kids, dogs and cats",
        traits: { Energy: 5, Affection: 9, Independence: 4, Trainability: 7 },
        healthTags: ["Neutered", "Microchipped"],
        vaccinations: [{ name: "Rabies", given: "2025-11-14", nextDue: "2026-11-14", by: "Dr. Noor" }],
        medications: [{ name: "Ear drops", instructions: "Biscuit only", dose: "4 drops", when: "Evening", course: "Ends 18 Nov", status: "Active" }],
        foodPlan: [{ meal: "Breakfast", time: "12:30", portion: "1 cup", food: "Kibble (owner supply)" }],
        allergies: "None known", waterAndTreats: "Fresh water always", exercise: [{ time: "11:30", activity: "Yard session", description: "Together, off lead", length: "30 min" }],
        microchip: "985 112 004 563 441", arrived: "2026-08-20", spayedOrNeutered: "Yes", kennel: "D-07", assignedTo: "Sara M.",
        staffNotes: "Must be adopted together.", healthStatus: "Healthy & happy", joinedFamily: "Aug 2026"
      },
      {
        id: "pepper", name: "Pepper", species: "Dog", breed: "Border collie mix", ageText: "4 yrs", ageGroup: "Adult", sex: "Girl", size: "Medium", weight: "18 kg",
        shelterId: "austin-paws", location: "Pflugerville, TX", distance: 15, tagline: "Loves having a job to do", status: "New arrival",
        photo: "", extraPhotos: [], fee: 150,
        about: "Pepper is a bright, busy collie mix who loves puzzle toys, agility and long hikes. Photos coming soon!",
        personality: ["Playful", "Curious"], personalityTags: ["Smart", "Active", "Playful"],
        goodWith: ["Other dogs"], goodWithText: "Other dogs",
        traits: { Energy: 9, Affection: 7, Independence: 5, Trainability: 10 },
        healthTags: ["Spayed"],
        vaccinations: [{ name: "FVRCP kitten 1", given: "2026-10-28", nextDue: "2026-11-18", by: "Dr. Aziz" }],
        medications: [], foodPlan: [], allergies: "None known", waterAndTreats: "Fresh water always", exercise: [],
        microchip: "Pending", arrived: "2026-11-05", spayedOrNeutered: "Yes", kennel: "D-09", assignedTo: "Imran K.",
        staffNotes: "Needs mental exercise every day.", healthStatus: "Healthy & happy", joinedFamily: "Nov 2026"
      },
      {
        id: "mochi", name: "Mochi", species: "Cat", breed: "Ragdoll", ageText: "6 yrs", ageGroup: "Senior", sex: "Boy", size: "Medium", weight: "6 kg",
        shelterId: "austin-paws", location: "Austin, TX", distance: 6, tagline: "Senior, serene & sweet", status: "New arrival",
        photo: "", extraPhotos: [], fee: 50,
        about: "Mochi is a gentle, floppy ragdoll who wants nothing more than a soft blanket and a warm lap.",
        personality: ["Calm", "Affectionate"], personalityTags: ["Calm", "Lap cat"],
        goodWith: ["Children", "Cats"], goodWithText: "Calm kids, cats",
        traits: { Energy: 2, Affection: 9, Independence: 5, Trainability: 4 },
        healthTags: ["Neutered", "Vet checked"], vaccinations: [], medications: [], foodPlan: [], allergies: "None known", waterAndTreats: "Fresh water always", exercise: [],
        microchip: "985 112 004 563 509", arrived: "2026-11-10", spayedOrNeutered: "Yes", kennel: "C-05", assignedTo: "Sara M.",
        staffNotes: "Very relaxed.", healthStatus: "Healthy & happy", joinedFamily: "Nov 2026"
      },
      {
        id: "oliver", name: "Oliver", species: "Dog", breed: "Beagle", ageText: "8 months", ageGroup: "Baby", sex: "Boy", size: "Small", weight: "9 kg",
        shelterId: "austin-paws", location: "Austin, TX", distance: 4, tagline: "Small paws, big adventures", status: "Ready to adopt",
        photo: "images/oliver.jpg", extraPhotos: [], fee: 150,
        about: "Oliver is a happy beagle puppy with a big nose and an even bigger heart. He's learning sit and stay and loves sniffing walks.",
        personality: ["Playful", "Curious"], personalityTags: ["Playful", "Curious", "Puppy"],
        goodWith: ["Children", "Other dogs"], goodWithText: "Kids and dogs",
        traits: { Energy: 8, Affection: 8, Independence: 4, Trainability: 6 },
        healthTags: ["Microchipped", "Vet checked"], vaccinations: [{ name: "DHPP", given: "2026-07-11", nextDue: "2027-07-11", by: "Dr. Noor" }],
        medications: [], foodPlan: [{ meal: "Breakfast", time: "8:00", portion: "1 cup", food: "Puppy kibble" }, { meal: "Dinner", time: "17:30", portion: "1 cup", food: "Puppy kibble" }],
        allergies: "None known", waterAndTreats: "Fresh water always", exercise: [{ time: "9:00", activity: "Sniff walk", description: "Slow, lots of sniffing", length: "25 min" }],
        microchip: "985 112 004 563 612", arrived: "2026-07-01", spayedOrNeutered: "Not yet", kennel: "D-02", assignedTo: "Sara M.",
        staffNotes: "Still learning house-training.", healthStatus: "Healthy & happy", joinedFamily: "Jul 2026"
      },
      {
        id: "teddy", name: "Teddy", species: "Dog", breed: "Terrier mix", ageText: "3 yrs", ageGroup: "Adult", sex: "Boy", size: "Small", weight: "12.4 kg",
        shelterId: "austin-paws", location: "Austin, TX", distance: 3, tagline: "Sweet, wiggly and loyal", status: "Adopted",
        ownerUserId: "user-maya", adoptedDate: "2026-03-10",
        photo: "images/maya-and-teddy.jpg", extraPhotos: [], fee: 150,
        about: "Teddy found his forever family with Maya in March 2026.",
        personality: ["Affectionate"], personalityTags: ["Affectionate"], goodWith: ["Children"], goodWithText: "Kids",
        traits: { Energy: 6, Affection: 10, Independence: 3, Trainability: 7 },
        healthTags: ["Neutered", "Microchipped"], vaccinations: [], medications: [], foodPlan: [], allergies: "No chicken", waterAndTreats: "", exercise: [],
        microchip: "985 112 004 563 700", arrived: "2026-01-02", spayedOrNeutered: "Yes", kennel: "-", assignedTo: "-",
        staffNotes: "", healthStatus: "Adopted", joinedFamily: "Jan 2026"
      }
    ],

    applications: [
      { id: "PA-2049", petId: "milo", userId: "user-maya", applicantName: "Maya Rivera", email: "maya.rivera@email.com", phone: "(512) 555-0142", address: "1204 Willow St, Austin, TX", homeType: "Apartment", landlordPermission: "Yes — letter attached", outdoorSpace: "Shared courtyard", household: "2 adults, 1 child (age 8)", otherPets: "1 dog (Teddy)", hoursAlone: "2–4 hours", experience: "Our family had a lab for 11 years. I currently care for Teddy, adopted from Pawberry in March 2026.", reference: "Jordan Lee · (512) 555-0199", vetClinic: "Barton Creek Animal Clinic", visitTimes: ["Sat 15 Nov · morning", "Sun 16 Nov · afternoon"], quizScore: 88, status: "Under review", submittedDate: "2026-11-12", staffNote: "", reviewer: "Priya" },
      { id: "PA-2048", petId: "milo", userId: "", applicantName: "Ayesha Rahman", email: "ayesha.r@example.com", phone: "(512) 555-0147", address: "2104 Willow Creek Dr, Austin, TX", homeType: "House with yard", landlordPermission: "Owns home", outdoorSpace: "Fenced back yard", household: "2 adults, 1 child (8)", otherPets: "None", hoursAlone: "3–4 hours", experience: "Grew up with two Labradors and fostered a senior beagle in 2024. Works from home three days a week and walks daily by the lake.", reference: "Farhan Ahmed · (512) 555-0193", vetClinic: "Lakeline Animal Hospital", visitTimes: ["Sat 15 Nov · morning"], quizScore: 91, status: "Pending", submittedDate: "2026-11-10", staffNote: "", referenceCheck: "Pending" },
      { id: "PA-2047", petId: "luna", userId: "", applicantName: "Tanvir Hasan", email: "tanvir.h@example.com", phone: "(512) 555-0110", address: "88 Elm St, Austin, TX", homeType: "Apartment", landlordPermission: "Yes", outdoorSpace: "Balcony", household: "1 adult", otherPets: "None", hoursAlone: "5–7 hours", experience: "Had cats as a child.", reference: "Rumi Akter · (512) 555-0111", vetClinic: "", visitTimes: ["Sun 16 Nov · afternoon"], quizScore: 74, status: "Pending", submittedDate: "2026-11-09", staffNote: "", referenceCheck: "Pending" },
      { id: "PA-2046", petId: "clover", userId: "", applicantName: "Nusrat Jahan", email: "nusrat.j@example.com", phone: "(512) 555-0120", address: "12 Pecan Ave, Round Rock, TX", homeType: "House, no yard", landlordPermission: "Owns home", outdoorSpace: "None", household: "2 adults", otherPets: "None", hoursAlone: "2–4 hours", experience: "First rabbit, read a lot about rabbit care.", reference: "Selim Khan · (512) 555-0121", vetClinic: "", visitTimes: ["Flexible"], quizScore: 80, status: "Pending", submittedDate: "2026-11-08", staffNote: "", referenceCheck: "Passed" },
      { id: "PA-2045", petId: "milo", userId: "", applicantName: "Imran Khan", email: "imran.k@example.com", phone: "(512) 555-0130", address: "301 Congress Ave, Austin, TX", homeType: "Apartment", landlordPermission: "Approval pending", outdoorSpace: "None", household: "1 adult", otherPets: "None", hoursAlone: "More than 7 hours", experience: "No previous pets.", reference: "Ali Hasan · (512) 555-0131", vetClinic: "", visitTimes: ["Tue 18 Nov · evening"], quizScore: 58, status: "Pending", submittedDate: "2026-11-07", staffNote: "", referenceCheck: "Pending" },
      { id: "PA-2044", petId: "pepper", userId: "", applicantName: "Farzana Akter", email: "farzana.a@example.com", phone: "(512) 555-0140", address: "45 Ranch Rd, Pflugerville, TX", homeType: "House with yard", landlordPermission: "Owns home", outdoorSpace: "Large yard", household: "2 adults, 2 children", otherPets: "1 dog", hoursAlone: "Less than 2 hours", experience: "Agility hobbyist, two collies before.", reference: "Mina Das · (512) 555-0141", vetClinic: "Pflugerville Vet", visitTimes: ["Sat 15 Nov · morning"], quizScore: 95, status: "Approved", submittedDate: "2026-11-05", staffNote: "Great fit.", referenceCheck: "Passed" },
      { id: "PA-2043", petId: "biscuit-and-pip", userId: "", applicantName: "Rafi Ahmed", email: "rafi.a@example.com", phone: "(512) 555-0150", address: "9 Oak St, Austin, TX", homeType: "Apartment", landlordPermission: "No", outdoorSpace: "None", household: "1 adult", otherPets: "None", hoursAlone: "More than 7 hours", experience: "None.", reference: "-", vetClinic: "", visitTimes: [], quizScore: 42, status: "Rejected", submittedDate: "2026-11-03", staffNote: "Landlord does not allow pets.", referenceCheck: "Not done" }
    ],

    boardings: [
      {
        id: "BR-2052", petId: "teddy", petName: "Teddy", ownerUserId: "user-maya", ownerName: "Maya Rivera", shelterId: "austin-paws",
        dropOff: "2026-12-20", dropOffTime: "9:00 AM", pickUp: "2026-12-27", pickUpTime: "5:00 PM",
        feeding: "1 cup of salmon kibble at 7 AM and 6 PM. No chicken — sensitive stomach.", medication: "Apoquel 16 mg once daily with breakfast",
        careNeeds: ["Daily medication", "Special diet", "Anxious during storms", "Needs 2 walks a day"], notes: "Loves tennis balls. Sleeps with his blue blanket (packed in his bag).",
        emergencyContact: "Jordan Lee", emergencyPhone: "(512) 555-0199", vetConsent: true, dailyPhoto: true, status: "Approved", submittedDate: "2026-12-01",
        careLog: [
          { date: "2026-12-22", time: "7:05 AM", title: "Breakfast", type: "Feeding", description: "Ate all of his salmon kibble. No chicken, as requested.", by: "Priya S." },
          { date: "2026-12-22", time: "7:10 AM", title: "Apoquel 16 mg", type: "Medication", description: "Given with breakfast. No itching today.", by: "Priya S." },
          { date: "2026-12-22", time: "9:30 AM", title: "Morning walk + fetch", type: "Exercise", description: "40 minutes around the meadow loop. Very into the tennis ball.", by: "Marcus T." },
          { date: "2026-12-22", time: "6:00 PM", title: "Dinner", type: "Feeding", description: "Ate about ¾ of his dinner — normal for an exciting day.", by: "Priya S." },
          { date: "2026-12-22", time: "7:30 PM", title: "Evening playtime", type: "Exercise", description: "Gentle play with Biscuit, then settled on his blue blanket.", by: "Marcus T." },
          { date: "2026-12-21", time: "7:00 AM", title: "Breakfast", type: "Feeding", description: "Ate everything.", by: "Priya S." },
          { date: "2026-12-20", time: "9:00 AM", title: "Checked in", type: "Exercise", description: "Arrived happy with his blue blanket.", by: "Marcus T." }
        ],
        healthUpdates: [
          { date: "2026-12-22", time: "8:05 PM", type: "Daily check-in", mood: "Happy", appetite: "Good", weight: "12.4", temperature: "38.5", note: "Teddy was a little nervous during last night's thunder but settled quickly with his blanket. No concerns.", by: "Ana R." }
        ],
        photos: [
          { picture: "images/maya-and-teddy.jpg", caption: "Morning zoomies in the meadow", time: "10:12 AM · Marcus T." },
          { picture: "images/maya-and-teddy.jpg", caption: "Cuddles with Priya at lunch", time: "1:40 PM · Marcus T." },
          { picture: "images/maya-and-teddy.jpg", caption: "Nap time on his blue blanket", time: "8:05 PM · Marcus T." }
        ]
      },
      { id: "BR-2051", petId: "", petName: "Biscuit", ownerUserId: "", ownerName: "R. Karim", shelterId: "austin-paws", dropOff: "2026-12-14", dropOffTime: "9:00 AM", pickUp: "2026-12-23", pickUpTime: "5:00 PM", feeding: "1 cup kibble (owner supply)", medication: "Ear drops, 4 drops evening", careNeeds: ["Daily medication"], notes: "", emergencyContact: "R. Karim", emergencyPhone: "(512) 555-0160", vetConsent: true, dailyPhoto: true, status: "Currently Boarding", submittedDate: "2026-10-30", careLog: [],
        healthUpdates: [
          { date: "2026-12-18", time: "10:20", type: "Daily check-in", mood: "Happy", appetite: "Good", weight: "", temperature: "", note: "Biscuit ate all of his breakfast and enjoyed a long yard session. Energy is great and his coat looks shiny.", by: "Sara M." },
          { date: "2026-12-17", time: "16:45", type: "Medication given", mood: "Calm", appetite: "Good", weight: "", temperature: "", note: "Evening ear drops given without fuss. Redness is clearly reduced compared with the start of his stay.", by: "Imran K." },
          { date: "2026-12-16", time: "09:10", type: "Health concern", mood: "Anxious", appetite: "Reduced", weight: "", temperature: "", note: "Skipped half of breakfast and was a little quiet. Vet checked him and found nothing worrying. We will keep watching.", by: "Sara M." }
        ], photos: [] },
      { id: "BR-2050", petId: "", petName: "Mochi", ownerUserId: "", ownerName: "N. Chowdhury", shelterId: "austin-paws", dropOff: "2026-12-15", dropOffTime: "9:00 AM", pickUp: "2026-12-26", pickUpTime: "5:00 PM", feeding: "Wet food twice a day", medication: "", careNeeds: [], notes: "Quiet room preferred", emergencyContact: "N. Chowdhury", emergencyPhone: "(512) 555-0161", vetConsent: true, dailyPhoto: false, status: "Currently Boarding", submittedDate: "2026-11-01", careLog: [], healthUpdates: [], photos: [] },
      { id: "BR-2049", petId: "", petName: "Rex", ownerUserId: "", ownerName: "T. Ahmed", shelterId: "austin-paws", dropOff: "2026-12-16", dropOffTime: "9:00 AM", pickUp: "2026-12-28", pickUpTime: "5:00 PM", feeding: "2 cups kibble", medication: "", careNeeds: ["Needs 2 walks a day"], notes: "Two walks daily", emergencyContact: "T. Ahmed", emergencyPhone: "(512) 555-0162", vetConsent: true, dailyPhoto: true, status: "Currently Boarding", submittedDate: "2026-11-02", careLog: [], healthUpdates: [], photos: [] },
      { id: "BR-2048", petId: "", petName: "Coco", ownerUserId: "", ownerName: "F. Islam", shelterId: "austin-paws", dropOff: "2026-12-17", dropOffTime: "9:00 AM", pickUp: "2026-12-30", pickUpTime: "5:00 PM", feeding: "Grain-free food only", medication: "", careNeeds: ["Special diet"], notes: "Grain-free food only", emergencyContact: "F. Islam", emergencyPhone: "(512) 555-0163", vetConsent: true, dailyPhoto: true, status: "Currently Boarding", submittedDate: "2026-11-03", careLog: [], healthUpdates: [], photos: [] },
      { id: "BR-2047", petId: "", petName: "Archie", ownerUserId: "", ownerName: "Liam Carter", shelterId: "oakridge", dropOff: "2026-06-10", dropOffTime: "9:00 AM", pickUp: "2026-06-16", pickUpTime: "5:00 PM", feeding: "2 cups kibble, 7 AM & 5 PM", medication: "Joint supplement with breakfast", careNeeds: [], notes: "Needs a quiet sleeping area. Loves a short walk after dinner.", emergencyContact: "Liam Carter", emergencyPhone: "206-555-0176", vetConsent: true, dailyPhoto: true, status: "Completed", submittedDate: "2026-06-01", careLog: [], healthUpdates: [{ date: "2026-06-12", time: "9:00", type: "Daily check-in", mood: "Happy", appetite: "Good", weight: "", temperature: "", note: "Bright, active and ate a full breakfast. Enjoyed the garden.", by: "Nina P." }], photos: [] },
      { id: "BR-2046", petId: "", petName: "Luna", ownerUserId: "user-sophia", ownerName: "Sophia Bennett", shelterId: "happy-paws", dropOff: "2026-12-28", dropOffTime: "9:00 AM", pickUp: "2027-01-03", pickUpTime: "5:00 PM", feeding: "Wet food twice a day", medication: "", careNeeds: [], notes: "Quiet room preferred", emergencyContact: "Sophia Bennett", emergencyPhone: "(206) 555-0190", vetConsent: true, dailyPhoto: true, status: "Pending", submittedDate: "2026-12-15", careLog: [], healthUpdates: [], photos: [] },
      { id: "BR-2041", petId: "", petName: "Pepper", ownerUserId: "", ownerName: "Ethan Lee", shelterId: "second-chance", dropOff: "2026-12-22", dropOffTime: "9:00 AM", pickUp: "2026-12-28", pickUpTime: "5:00 PM", feeding: "1.5 cups kibble", medication: "", careNeeds: [], notes: "First boarding stay", emergencyContact: "Ethan Lee", emergencyPhone: "(512) 555-0191", vetConsent: true, dailyPhoto: true, status: "Pending", submittedDate: "2026-12-14", careLog: [], healthUpdates: [], photos: [] }
    ],

    quizQuestions: [
      { id: "question-1", category: "Lifestyle", question: "How many hours will the pet typically spend alone each weekday?", options: [{ text: "Less than 2 hours", points: 8 }, { text: "2–4 hours", points: 8 }, { text: "5–7 hours", points: 4 }, { text: "More than 7 hours", points: 0 }] },
      { id: "question-2", category: "Home environment", question: "What best describes your current living arrangement?", options: [{ text: "Owned home", points: 10 }, { text: "Rented, pets allowed", points: 8 }, { text: "Rented, approval pending", points: 4 }, { text: "Temporary housing", points: 0 }] },
      { id: "question-3", category: "Pet care", question: "How would you handle an unexpected veterinary expense?", options: [{ text: "Pet insurance", points: 12 }, { text: "Dedicated savings", points: 12 }, { text: "Payment plan", points: 6 }, { text: "Not yet considered", points: 0 }] },
      { id: "question-4", category: "Pet care", question: "What would you arrange before leaving your pet during a holiday?", options: [{ text: "A thoughtful, planned response", points: 7 }, { text: "An occasional response", points: 4 }, { text: "Ask someone else later", points: 2 }, { text: "No plan is needed", points: 0 }] },
      { id: "question-5", category: "Pet care", question: "What steps would you take to help a newly adopted pet settle into your home?", options: [{ text: "A thoughtful, planned response", points: 7 }, { text: "An occasional response", points: 4 }, { text: "Ask someone else later", points: 2 }, { text: "No plan is needed", points: 0 }] },
      { id: "question-6", category: "Pet care", question: "How often should a pet receive routine veterinary wellness checks?", options: [{ text: "At least once a year", points: 7 }, { text: "Only when they seem unwell", points: 3 }, { text: "Every few years", points: 1 }, { text: "Not sure", points: 0 }] },
      { id: "question-7", category: "Pet care", question: "Which approach best supports positive behavior during training?", options: [{ text: "Rewards and patience", points: 7 }, { text: "A mix of rewards and scolding", points: 3 }, { text: "Punishment when they get it wrong", points: 0 }, { text: "No training is needed", points: 0 }] },
      { id: "question-8", category: "Pet care", question: "How would you introduce your new pet to other pets at home?", options: [{ text: "Slowly, over several days", points: 7 }, { text: "In one supervised meeting", points: 4 }, { text: "Let them sort it out", points: 1 }, { text: "I have no other pets", points: 7 }] },
      { id: "question-9", category: "Pet care", question: "Who will look after the pet's daily needs?", options: [{ text: "Me, with a backup person", points: 7 }, { text: "Me only", points: 5 }, { text: "Whoever is home", points: 2 }, { text: "Not decided yet", points: 0 }] },
      { id: "question-10", category: "Lifestyle", question: "How would a move to a new home affect your pet?", options: [{ text: "My pet comes with me, always", points: 7 }, { text: "I'd look for a pet-friendly place", points: 5 }, { text: "I might rehome the pet", points: 0 }, { text: "Not sure", points: 1 }] },
      { id: "question-11", category: "Pet care", question: "How would you keep your pet at a healthy weight?", options: [{ text: "Measured meals and daily exercise", points: 7 }, { text: "Feed when they ask", points: 2 }, { text: "Lots of treats", points: 0 }, { text: "Ask the vet for a plan", points: 7 }] },
      { id: "question-12", category: "Home environment", question: "How will you make your home safe for a new pet?", options: [{ text: "Remove hazards and secure exits", points: 7 }, { text: "Fix things as problems appear", points: 3 }, { text: "Nothing special", points: 0 }, { text: "Ask the shelter for a checklist", points: 6 }] },
      { id: "question-13", category: "Pet care", question: "What would you do if your pet showed a behaviour problem?", options: [{ text: "Work with a trainer or vet", points: 7 }, { text: "Try to fix it myself", points: 4 }, { text: "Ignore it", points: 0 }, { text: "Return the pet", points: 0 }] }
    ],

    careTasks: [
      { id: "task-1", category: "Feeding", petName: "Milo", description: "1.5 cups salmon kibble", time: "8:00", doneBy: "SM" },
      { id: "task-2", category: "Feeding", petName: "Luna", description: "1/3 cup wet food", time: "8:15", doneBy: "IK" },
      { id: "task-3", category: "Feeding", petName: "Clover", description: "Hay, pellets and greens", time: "8:30", doneBy: "SM" },
      { id: "task-4", category: "Feeding", petName: "Biscuit", description: "1 cup kibble (owner supply)", time: "12:30", doneBy: "" },
      { id: "task-5", category: "Feeding", petName: "Milo", description: "1.5 cups salmon kibble", time: "17:30", doneBy: "" },
      { id: "task-6", category: "Medication", petName: "Milo", description: "Carprofen 50 mg with food", time: "8:00", doneBy: "SM" },
      { id: "task-7", category: "Medication", petName: "Clover", description: "Antibiotic 0.5 ml", time: "9:00", doneBy: "" },
      { id: "task-8", category: "Medication", petName: "Biscuit", description: "Ear drops, 4 drops", time: "17:00", doneBy: "" },
      { id: "task-9", category: "Exercise", petName: "Milo", description: "Morning walk, 30 min", time: "7:30", doneBy: "IK" },
      { id: "task-10", category: "Exercise", petName: "Milo", description: "Yard play, 45 min", time: "11:00", doneBy: "SM" },
      { id: "task-11", category: "Exercise", petName: "Biscuit", description: "Yard session, 30 min", time: "11:30", doneBy: "SM" },
      { id: "task-12", category: "Exercise", petName: "Luna", description: "Playroom time, 20 min", time: "14:00", doneBy: "" },
      { id: "task-13", category: "Exercise", petName: "Milo", description: "Evening stroll, 20 min", time: "18:30", doneBy: "" }
    ],

    boardingVaccinations: [
      { petName: "Mochi", owner: "N. Chowdhury", proof: "Certificate on file", vaccine: "Bordetella", given: "2026-11-20", validUntil: "2027-05-20" },
      { petName: "Mochi", owner: "N. Chowdhury", proof: "Certificate on file", vaccine: "Rabies", given: "2026-02-02", validUntil: "2027-02-02" },
      { petName: "Rex", owner: "T. Ahmed", proof: "Certificate on file", vaccine: "Rabies", given: "2025-12-29", validUntil: "2026-12-29" },
      { petName: "Coco", owner: "F. Islam", proof: "Vet letter on file", vaccine: "DHPP", given: "2026-01-12", validUntil: "2027-01-12" },
      { petName: "Biscuit", owner: "R. Karim", proof: "Certificate on file", vaccine: "Rabies", given: "2026-11-14", validUntil: "2027-11-14" }
    ],

    notifications: [
      { id: "note-1", title: "Boarding request needs review", message: "Luna’s stay at Happy Paws Haven begins soon.", time: "8 minutes ago", read: false },
      { id: "note-2", title: "New shelter verification", message: "Safe Tails Society submitted all required verification documents.", time: "42 minutes ago", read: false },
      { id: "note-3", title: "Application overdue", message: "Application PA-2045 has been awaiting a decision for more than 7 days.", time: "2 hours ago", read: false },
      { id: "note-4", title: "Weekly adoption milestone", message: "The community completed 52 successful adoptions this week.", time: "Yesterday", read: true },
      { id: "note-5", title: "Staff account activated", message: "Maya Rodriguez activated her new shelter manager account.", time: "Yesterday", read: true }
    ],

    activities: [
      { title: "Application approved", message: "Farzana Akter was approved to adopt Pepper.", time: "8 min ago" },
      { title: "New shelter joined", message: "Safe Tails Society completed verification.", time: "42 min ago" },
      { title: "Boarding request", message: "Luna’s boarding request is awaiting review.", time: "1 hr ago" },
      { title: "Pet profile added", message: "Austin Paws Rescue added Pepper.", time: "3 hrs ago" }
    ],

    settings: {
      platformName: "pawberry",
      supportEmail: "support@pawberry.com",
      description: "A kinder way to connect pets, people, and trusted shelters.",
      timezone: "Central Time (CT)",
      boardingPricePerNight: 35,
      notificationChoices: { newApplications: true, shelterVerification: true, boardingUpdates: true, weeklySummary: false, securityAlerts: true }
    },

    /* Numbers for the admin charts (these represent the whole platform) */
    platformStatistics: {
      monthNames: ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec", "Jan", "Feb", "Mar", "Apr", "May", "Jun"],
      monthlyAdoptions: [28, 37, 34, 49, 46, 60, 54, 67, 64, 75, 72, 84],
      speciesAdoptions: { Dogs: 1245, Cats: 764, Other: 175 },
      shelterAdoptions: [["Greenwood Rescue Center", 286], ["Happy Paws Haven", 251], ["Oakridge Animal Shelter", 229], ["Second Chance Collective", 204], ["Austin Paws Rescue", 183]]
    }
  };
}

/* ---------- Load and save ---------- */

// Change this number whenever the starting data changes.
// Browsers holding an older copy will then start again with the new data.
const databaseVersion = 2;

// Read the whole database from the browser. If it is empty (or too old), create it.
function loadDatabase() {
  const savedText = localStorage.getItem(databaseStorageName);
  let database = savedText === null ? null : JSON.parse(savedText);
  if (database === null || database.version !== databaseVersion) {
    database = createStartingData();
    database.version = databaseVersion;
  }
  updateBoardingStatusesByDate(database);
  saveDatabase(database);
  return database;
}

// Boarding stays move along by themselves as the days pass:
// an approved stay becomes "Currently Boarding" on the drop-off day,
// and becomes "Completed" after the pick-up day.
function updateBoardingStatusesByDate(database) {
  const today = new Date();
  const todayText = today.getFullYear() + "-" + String(today.getMonth() + 1).padStart(2, "0") + "-" + String(today.getDate()).padStart(2, "0");
  database.boardings.forEach(function (boarding) {
    const isActiveStatus = boarding.status === "Approved" || boarding.status === "Currently Boarding";
    if (!isActiveStatus) { return; }
    if (boarding.pickUp < todayText) {
      boarding.status = "Completed";
    } else if (boarding.dropOff <= todayText) {
      boarding.status = "Currently Boarding";
    }
  });
}

// Save the whole database back into the browser.
function saveDatabase(database) {
  localStorage.setItem(databaseStorageName, JSON.stringify(database));
}

// Delete everything and start again with the starting data.
function resetDatabase() {
  localStorage.removeItem(databaseStorageName);
  localStorage.removeItem(signedInUserStorageName);
  return loadDatabase();
}

/* ---------- Small helpers to find things ---------- */

function findPetById(database, petId) {
  return database.pets.find(function (pet) { return pet.id === petId; });
}

function findShelterById(database, shelterId) {
  return database.shelters.find(function (shelter) { return shelter.id === shelterId; });
}

function findUserById(database, userId) {
  return database.users.find(function (user) { return user.id === userId; });
}

function findApplicationById(database, applicationId) {
  return database.applications.find(function (application) { return application.id === applicationId; });
}

function findBoardingById(database, boardingId) {
  return database.boardings.find(function (boarding) { return boarding.id === boardingId; });
}

// Make a new id like "PA-2050" by adding one to the biggest number used so far.
function createNextId(listOfItems, prefix) {
  let biggestNumber = 2000;
  listOfItems.forEach(function (item) {
    const numberPart = parseInt(String(item.id).replace(prefix + "-", ""), 10);
    if (!isNaN(numberPart) && numberPart > biggestNumber) {
      biggestNumber = numberPart;
    }
  });
  return prefix + "-" + (biggestNumber + 1);
}

// Make a simple id from a name, for example "Max Power" -> "max-power-1734".
function createIdFromName(name) {
  const simpleName = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
  return simpleName + "-" + Date.now().toString().slice(-5);
}
