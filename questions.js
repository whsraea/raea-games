// ============================================================
//  EDIT YOUR QUESTIONS HERE
//  Each round has categories. Each category has clues in order
//  from cheapest to most expensive. Each clue is [clue, answer].
//  Add or remove whole categories freely (3 to 6 works best).
// ============================================================
window.GAME = {
  title: "RAEA Jeopardy",
  rounds: [
    {
      name: "Round 1",
      values: [200, 400, 600, 800, 1000],
      categories: [
        { name: "Plane Facts", clues: [
          ["Planes take off into this kind of wind because it gives the wings more lift at a lower ground speed.", "A headwind"],
          ["Despite the nickname, an airliner's 'black box' recorders are painted this color so searchers can find them.", "Orange"],
          ["Most airliners cruise at roughly this altitude, in feet.", "About 35,000 ft (roughly 30,000 to 42,000)"],
          ["The white lines jets leave across the sky are mostly made of this.", "Ice crystals (from water vapor in the exhaust): contrails"],
          ["The tiny hole in a cabin window lets the outer pane carry the pressure load and stops this from forming.", "Fog / condensation (it's a 'breather hole')"]
        ]},
        { name: "Rocket Science", clues: [
          ["Newton's third law: every action has an equal and opposite this.", "Reaction"],
          ["Rockets work in space, with no air to push on, because they push against this.", "Their own exhaust (the mass they throw out the back)"],
          ["To stay in low Earth orbit you need to move at about this many km/h.", "About 28,000 km/h (17,500 mph, 7.8 km/s)"],
          ["Launch pads dump huge amounts of this onto the pad at liftoff to soak up sound and heat.", "Water (a deluge / sound suppression system)"],
          ["The rocket equation says a rocket's change in speed depends on exhaust speed and this ratio.", "Mass ratio (full mass divided by empty mass)"]
        ]},
        { name: "Space Is Weird", clues: [
          ["Because the ISS circles Earth every 90 minutes or so, astronauts see about this many sunrises a day.", "16"],
          ["Astronauts on the ISS float not because there's no gravity, but because they are doing this.", "Falling (constant free fall around Earth)"],
          ["In space, astronauts' spines stretch and they can grow up to about this percent taller.", "About 3%"],
          ["On this planet, one day is longer than one year.", "Venus"],
          ["Sunlight takes about this long to reach Earth.", "About 8 minutes (8 min 20 s)"]
        ]},
        { name: "Legends", clues: [
          ["In 1903 at Kitty Hawk, these brothers made the first powered airplane flight.", "The Wright brothers"],
          ["In 1947 he broke the sound barrier in the Bell X-1.", "Chuck Yeager"],
          ["In 1961 he became the first human in space.", "Yuri Gagarin"],
          ["John Glenn asked for this NASA mathematician to double-check the computer's numbers before his 1962 flight.", "Katherine Johnson"],
          ["He launched the world's first liquid-fueled rocket in 1926, in Massachusetts.", "Robert Goddard"]
        ]},
        { name: "Fails & Fixes", clues: [
          ["Apollo 13's famous radio call: 'Houston, we've had a ___.'", "Problem"],
          ["The Mars Climate Orbiter was lost in 1999 because two teams used different these.", "Units (metric vs. US customary)"],
          ["To survive, the Apollo 13 crew had to fit a square one of these into a round hole.", "A carbon dioxide (CO2) scrubber / filter"],
          ["The 1986 Challenger disaster was traced to these rubber seals failing in cold weather.", "O-rings"],
          ["Hubble's first images were blurry because this part was ground very slightly to the wrong shape.", "Its main (primary) mirror"]
        ]}
      ]
    },
    {
      name: "Round 2",
      values: [400, 800, 1200, 1600, 2000],
      categories: [
        { name: "By the Numbers", clues: [
          ["The number of F-1 engines on the first stage of the Saturn V.", "Five"],
          ["The number of people who have walked on the Moon.", "12"],
          ["The speed of sound at sea level is roughly this many mph.", "About 767 mph (343 m/s)"],
          ["The ISS goes around Earth once in about this many minutes.", "About 90"],
          ["Voyager 2 is the only spacecraft to visit Uranus and Neptune. It visited this many planets in total.", "Four (Jupiter, Saturn, Uranus, Neptune)"]
        ]},
        { name: "Name That Aircraft", clues: [
          ["The supersonic airliner that retired in 2003.", "Concorde"],
          ["The 'Blackbird': still the fastest crewed jet that breathes air.", "SR-71"],
          ["The largest passenger airliner ever built, with two full-length decks.", "Airbus A380"],
          ["The rocket plane Chuck Yeager flew to break the sound barrier.", "Bell X-1"],
          ["This 1960s rocket plane flew to the edge of space; Neil Armstrong was one of its pilots.", "X-15"]
        ]},
        { name: "Mars", clues: [
          ["Mars's nickname, which comes from rusty iron in its dust.", "The Red Planet"],
          ["The tallest volcano in the solar system, found on Mars.", "Olympus Mons"],
          ["The NASA rover that landed in Jezero Crater in 2021.", "Perseverance"],
          ["A radio signal takes roughly this range of minutes to travel one way between Earth and Mars.", "About 3 to 22 minutes"],
          ["Name both moons of Mars.", "Phobos and Deimos"]
        ]},
        { name: "How Things Fly", clues: [
          ["The upward force a wing creates.", "Lift"],
          ["If a wing's angle of attack gets too steep, the wing does this.", "Stalls"],
          ["Most helicopters use this to stop the body spinning opposite the main rotor.", "A tail rotor"],
          ["Hot air balloons rise because hot air has lower this than cool air.", "Density"],
          ["The part of a jet engine that squeezes incoming air before fuel is added.", "The compressor"]
        ]},
        { name: "Inside a Rocket Engine", clues: [
          ["A liquid rocket carries two propellants: a fuel and this.", "An oxidizer"],
          ["Many liquid engines cool the nozzle by running this through channels in its walls before burning it.", "The propellant, usually the fuel (regenerative cooling)"],
          ["Landing and reflying Falcon 9 boosters makes the rocket this.", "(Partly) reusable"],
          ["In this bell-shaped part, hot gas speeds up past the speed of sound.", "The nozzle"],
          ["The bright repeating diamond pattern sometimes seen in exhaust.", "Shock diamonds (Mach diamonds)"]
        ]}
      ]
    }
  ],
  final: {
    category: "Planets",
    clue: "It is the only planet in our solar system not named after a god or goddess from Greek or Roman mythology.",
    answer: "Earth"
  }
};
