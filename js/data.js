// All the personal content lives here. Edit this file to update the site.
const DATA = {
  name: 'Ekin Oğuz',
  role: 'MIS master\'s student',
  place: 'Fethiye, Muğla',
  bio: [
    'Hi! Welcome to my personal website.',
    'I am Ekin Oğuz from Fethiye, Muğla. I am currently doing my master\'s in Management Information Systems at Muğla Sıtkı Koçman University. I finished my bachelor\'s at İzmir Demokrasi University, also in MIS.',
    'I like data analytics, conducting research, and using/experimenting with AI.',
    'I am open to any kind of work or projects you have in mind, so just add me and send a message!'
  ],
  education: [
    ['Master\'s, MIS', 'Muğla Sıtkı Koçman University (current)'],
    ['Bachelor\'s, MIS', 'İzmir Demokrasi University']
  ],
  links: [
    { id: 'steam', name: 'Steam', url: 'https://steamcommunity.com/profiles/76561198821023801/' },
    { id: 'linkedin', name: 'LinkedIn', url: 'https://www.linkedin.com/in/ekinnoguzz/' },
    { id: 'github', name: 'GitHub', url: 'https://github.com/Ekinnoguzz' },
    { id: 'ytmusic', name: 'YouTube Music', url: 'https://music.youtube.com/@ekinnoguzz' },
    { id: 'instagram', name: 'Instagram', url: 'https://www.instagram.com/ekinnoguzz/' }
  ],
  games: ['Mount & Blade: Warband', 'Minecraft', 'Elden Ring', 'Red Dead Redemption 2', 'Sea of Thieves', 'Counter-Strike', 'Fallout 1 & 2', 'Dying Light', 'Stardew Valley'],
  music: ['Portishead', 'Tricky', 'Hooverphonic', 'Pink Floyd', 'Tool', 'Sneaker Pimps', 'Marilyn Manson', 'Deftones', 'Hardal'],
  favouriteBand: 'Archive',
  favouriteAlbum: 'Londinium',
  favouriteTrack: 'Again',
  // Wallpapers: file, name, then the spot to keep centred (x and y, 0 to 1) and the picture's width / height.
  photos: [
    ['martyr-orange', 'The Martyr (Orange)', .5, .585, 4 / 3],
    ['martyr-pink', 'The Martyr (Pink)', .5, .585, 4 / 3],
    ['martyr-white', 'The Martyr (White)', .5, .585, 4 / 3],
    ['illuminarium-star', 'Illuminarium Star', .51, .43, 2560 / 2542],
    ['neanderthal', 'Neanderthal', .5, .31, 4 / 3]
  ],
  projects: [
    {
      id: 'eq', name: 'EQPersonalizer', kind: 'Web app', year: '2025',
      line: 'A quiz that turns your music taste into a custom 31-band equaliser.',
      text: ['Tools like Equalizer APO are powerful, but you need to know about frequencies, gain and Q factors to use them. EQPersonalizer asks simple questions about what you like to hear and works out the numbers for you.',
        'It combines your answers into a 31-band curve, smooths it to avoid harsh jumps, draws it live, and gives you a config you can copy or download for Equalizer APO. Everything runs in the browser, with no server.'],
      tech: ['JavaScript', 'HTML & CSS', 'Chart.js', 'Equalizer APO'], context: 'Artificial Intelligence course, solo project',
      shots: ['eq-1', 'eq-2', 'eq-3', 'eq-4']
    },
    {
      id: 'nextuni', name: 'Next Uni', kind: 'Web platform', year: '',
      line: 'Helps future students choose a university using data and real student reviews.',
      text: ['Choosing a university usually means digging through scattered sites full of scores and rankings. Next Uni puts official data on 205 universities next to reviews and ratings from students and graduates.',
        'It has search and filters, favourites, user accounts and a moderation panel, so every review is checked before it goes live. The team ran it with Agile and a Kanban board.'],
      tech: ['PHP (MVC)', 'MySQL', 'Python scraping', 'Agile / Trello'], context: 'Team of three, Ekin as project lead',
      shots: ['nextuni-1']
    },
    {
      id: 'board', name: 'Classroom Board', kind: 'Web platform', year: '',
      line: 'Shows which classrooms on campus are free right now.',
      text: ['Nobody could easily check which rooms were empty, so people walked around looking. This board shows each classroom as available, in session or occupied by students.',
        'Admins manage schedules and see usage statistics, teachers reserve rooms, and students can press "I\'m Here" to mark a room as in use. A chatbot answers questions like "Where is the nearest empty lab?".'],
      tech: ['MySQL', 'Role-based access', 'Chatbot', 'System analysis & UML'], context: 'System Analysis and Design course, solo project',
      shots: ['board-1', 'board-2']
    },
    {
      id: 'talos', name: 'TALOS', kind: 'Scheduling system', year: '2025',
      line: 'Builds conflict-free university timetables automatically.',
      text: ['TALOS stands for Timetable Assistant for Lectures & Optimal Scheduling. Courses are entered on a website, then a constraint-based heuristic scheduler places them into rooms and time slots.',
        'It places longer and more crowded classes first, avoids clashes for teachers and students, reduces idle time, and exports the finished timetable to Excel.'],
      tech: ['React', 'Firebase', 'Python', 'Constraint-based heuristics'], context: 'Two-person class project',
      shots: ['talos-logo.png', 'talos-2', 'talos-3']
    },
    {
      id: 'health', name: 'Health Tracker', kind: 'Mobile app', year: '',
      line: 'Tracks steps, water, calories, mood, weight and height in one place.',
      text: ['A mobile app for logging daily health routines. You set your own targets, and it sends a reminder at 7 pm if you are not close to your goal.',
        'It counts steps in the background and keeps a history, so you can look back at any date.'],
      tech: ['Flutter', 'SQLite', 'Step counter', 'Notifications'], context: 'New Product Launch presentation',
      shots: ['health-1', 'health-2']
    }
  ]
};
