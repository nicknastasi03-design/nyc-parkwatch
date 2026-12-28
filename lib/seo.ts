// Search and social metadata, and the questions shown at the bottom of the page.
export const SITE = {
  slug: "park",
  name: "ParkWatch NYC",
  url: "https://nycnow.app/park",
  title: "NYC Street Closures & Film Shoot Parking Check | NYC Now",
  description: "Before you leave the car, check an NYC address for street closures, film shoots holding parking, and alternate side rules. Free, no sign-up.",
  tagline: "Checks a New York City block for film-shoot parking holds and street closures.",
};

export const FAQ: Array<{ q: string; a: string }> = [
  {
    "q": "How do I find street closures near me in NYC?",
    "a": "Type an address. ParkWatch lists the construction closures the Department of Transportation has permitted on that street, with the blocks and dates, and draws them on a map."
  },
  {
    "q": "What happens to my car if there is a film shoot?",
    "a": "Cars left in a film shoot's no-parking zone are usually moved to a legal spot nearby and not to a tow pound. Call 311 or the local police precinct to find out where yours went. The paper signs on the block are what counts."
  },
  {
    "q": "Is alternate side parking in effect today?",
    "a": "ParkWatch links to the city's own alternate side page. For a plain yes or no, along with every suspension in the year ahead, use Today in NYC."
  },
  {
    "q": "Where does ParkWatch get its data?",
    "a": "Street closures come from the Department of Transportation and film permits come from the Mayor's Office of Media and Entertainment, both through NYC Open Data. The film permit list sometimes stops updating, and the page tells you when that has happened."
  },
  {
    "q": "Is ParkWatch NYC free, and who makes it?",
    "a": "Yes, it is free with no sign-up. ParkWatch NYC is part of NYC Now and is made by Drevic, a web studio in Brooklyn. It is not affiliated with the City of New York or the MTA."
  }
];

export const RELATED: Array<{ slug: string; name: string; what: string }> = [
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
