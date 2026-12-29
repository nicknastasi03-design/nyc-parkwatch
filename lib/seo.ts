// Search and social metadata, and the questions shown at the bottom of the page.
export const SITE = {
  slug: "park",
  name: "ParkWatch NYC",
  url: "https://nycnow.app/park",
  title: "Temporary No Parking Signs NYC: Check Your Street | NYC Now",
  description: "Why are there no parking signs on your block? See who posts them, how much notice they give, and check an address for full street closures. Free.",
  tagline: "Checks a New York City address for full construction closures on that street, and film permits when the city publishes them.",
};

export const FAQ: Array<{ q: string; a: string }> = [
  {
    "q": "Why are there temporary no parking signs on my street?",
    "a": "Often it is a film or TV shoot, road work, or a city construction project. Read the sign. Film shoot signs use a Film Office form. Ones that say Vehicular Towing Unit No Parking mean the permit allows towing. For construction signs, or if you can't tell, call 311."
  },
  {
    "q": "How much notice do temporary no parking signs have to give in NYC?",
    "a": "It depends on who posted them. Film shoot signs without towing go up at least 48 hours before the permit time. DOT full road closure work needs parking signs at least 48 hours before the work. Department of Design and Construction projects post notices at least 24 hours before. Other work can have other rules."
  },
  {
    "q": "Why is my street closed today?",
    "a": "It may be construction, a film shoot or an event. Type your address to see the full construction closures on that street, and any film permits the city has published. Parades, street fairs and block parties are in Crowd, also part of NYC Now. Emergencies such as a fire or a water main break may not be listed, so call 311."
  },
  {
    "q": "How do I check street closures by address in NYC?",
    "a": "Type the address above. ParkWatch lists the full closures for construction that the Department of Transportation has permitted on that street, anywhere along it in your borough, with cross streets and dates. Check the cross streets. A street may be open for part of the permit period, and partial work is not listed."
  },
  {
    "q": "Where is my car if it was moved for a film shoot?",
    "a": "The city says it is moved to the nearest available legal parking spot on the street. Call 311 to find out where. If you still can't find it, call the Film Office at 212-489-6710."
  },
  {
    "q": "Can a ticket be cleared if a film shoot moved my car?",
    "a": "If the NYPD Vehicle Towing Unit moved your car and it was ticketed, send the Film Office the ticket and a copy of the unit's tow log within 60 days of the ticket date. Don't send that ticket to the Parking Violations Bureau."
  },
  {
    "q": "Where does ParkWatch get its data?",
    "a": "Street closures come from the Department of Transportation and film permits from the Mayor's Office of Media and Entertainment, both through NYC Open Data. As of December 29, 2026, the city had added no film permit since September 28, 2026. ParkWatch does not show the paper signs."
  },
  {
    "q": "Is ParkWatch NYC free, and who makes it?",
    "a": "Yes, it is free with no sign-up. ParkWatch NYC is part of NYC Now and is made by Drevic, a web studio in Brooklyn. It is not affiliated with the City of New York or the MTA."
  }
];

export const RELATED: Array<{ slug: string; name: string; what: string }> = [
  {
    "slug": "crowd",
    "name": "Crowd",
    "what": "parades, street fairs and event closures today"
  },
  {
    "slug": "today",
    "name": "Today in NYC",
    "what": "is street cleaning on today"
  },
  {
    "slug": "towed",
    "name": "Towed or Stolen",
    "what": "find a missing car"
  },
  {
    "slug": "ticketfight",
    "name": "TicketFight",
    "what": "check a ticket for mistakes"
  }
];
