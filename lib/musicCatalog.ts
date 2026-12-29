import {
  buildTasteMatchedSongs,
  EMPTY_TASTE_PROFILE,
  isCleanNonVulgarText,
  isCleanSong,
  summarizeTasteProfile,
  type MoodId,
  type MusicTasteProfile,
  type PlaylistSong,
  type QueueSong,
  type UserPersonalPlaylist,
} from '@/lib/musicTaste';

export interface MoodPlaylist {
  id: MoodId;
  name: string;
  icon: string;
  tagline: string;
  studentScene: string;
  accentGradient: string;
  borderAccent: string;
  badgeClass: string;
  mixQuery: string;
  songs: PlaylistSong[];
}

export const STUDENT_MOOD_PLAYLISTS: MoodPlaylist[] = [
  {
    id: 'romantic',
    name: 'Love & Romantic',
    icon: '❤️',
    tagline: 'Soft dil waale vibes, late evening walks & crush energy',
    studentScene: 'Campus Sunset • Crush Daydream',
    accentGradient: 'from-rose-950/75 via-pink-950/55 to-black/75',
    borderAccent: 'border-rose-400/45 hover:border-rose-300/75',
    badgeClass: 'bg-rose-500/25 text-rose-200 border-rose-400/40',
    mixQuery: 'Ishq Di Baaziyaan Diljit Dosanjh Romantic Bollywood Hindi Love Songs',
    songs: [
      { id: 'rom-1', moodId: 'romantic', title: 'Ishq Di Bajiyaan', artist: 'Diljit Dosanjh', sourceInfo: 'Soorma • Clean Romantic Anthem', industry: 'Bollywood', tag: 'Soulful', query: 'Ishq Di Baaziyaan Diljit Dosanjh Soorma' },
      { id: 'rom-dilruba', moodId: 'romantic', title: 'Dilruba Dilnasheen', artist: 'Rito Riba', sourceInfo: 'Dilfek • Trending Clean Hit', industry: 'Hindi Singles', tag: 'Trending', query: 'Dilruba Dilnasheen Rito Riba Dilfek Play DMF' },
      { id: 'rom-2', moodId: 'romantic', title: 'Tum Se Hi', artist: 'Mohit Chauhan', sourceInfo: 'Jab We Met', industry: 'Bollywood', tag: 'Evergreen', query: 'Tum Se Hi Mohit Chauhan Jab We Met' },
      { id: 'rom-3', moodId: 'romantic', title: 'Apna Bana Le', artist: 'Arijit Singh & Sachin-Jigar', sourceInfo: 'Bhediya', industry: 'Bollywood', query: 'Apna Bana Le Arijit Singh Bhediya' },
      { id: 'rom-4', moodId: 'romantic', title: 'Kesariya', artist: 'Arijit Singh & Pritam', sourceInfo: 'Brahmāstra', industry: 'Bollywood', query: 'Kesariya Arijit Singh Brahmastra' },
      { id: 'rom-5', moodId: 'romantic', title: 'Tera Ban Jaunga', artist: 'Akhil Sachdeva & Tulsi Kumar', sourceInfo: 'Kabir Singh', industry: 'Bollywood', query: 'Tera Ban Jaunga Akhil Sachdeva Tulsi Kumar' },
      { id: 'rom-6', moodId: 'romantic', title: 'Raataan Lambiyan', artist: 'Jubin Nautiyal & Asees Kaur', sourceInfo: 'Shershaah', industry: 'Bollywood', query: 'Raataan Lambiyan Jubin Nautiyal Shershaah' },
      { id: 'rom-janiye', moodId: 'romantic', title: 'Janiye', artist: 'Vishal Mishra & Rashmeet Kaur', sourceInfo: 'Chor Nikal Ke Bhaga • Soulful Hit', industry: 'Bollywood', tag: 'Soulful', query: 'Jaaniye Vishal Mishra Chor Nikal Ke Bhaga' },
      { id: 'rom-7', moodId: 'romantic', title: 'Ishq', artist: 'Faheem Abdullah & Rauhan Malik', sourceInfo: 'Viral Indie Single', industry: 'Hindi Singles', tag: 'Indie', query: 'Ishq Faheem Abdullah Rauhan Malik Lost Found' },
      { id: 'rom-8', moodId: 'romantic', title: 'Husn', artist: 'Anuv Jain', sourceInfo: 'Acoustic Indie Single', industry: 'Hindi Singles', query: 'Husn Anuv Jain Official' },
      { id: 'rom-9', moodId: 'romantic', title: 'Heeriye', artist: 'Jasleen Royal ft. Arijit Singh', sourceInfo: 'Indie Romance Single', industry: 'Hindi Singles', query: 'Heeriye Jasleen Royal Arijit Singh' },
      { id: 'rom-10', moodId: 'romantic', title: 'Maan Meri Jaan', artist: 'King', sourceInfo: 'Champagne Talk', industry: 'Hindi Singles', query: 'Maan Meri Jaan King' },
      { id: 'rom-11', moodId: 'romantic', title: 'Until I Found You', artist: 'Stephen Sanchez', sourceInfo: 'Global Classic Love Hit', industry: 'English Famous', tag: 'Classic', query: 'Until I Found You Stephen Sanchez' },
      { id: 'rom-12', moodId: 'romantic', title: 'Perfect', artist: 'Ed Sheeran', sourceInfo: 'Divide Album', industry: 'English Famous', query: 'Perfect Ed Sheeran' },
      { id: 'rom-13', moodId: 'romantic', title: 'Dandelions', artist: 'Ruth B.', sourceInfo: 'Global Clean Romantic', industry: 'English Famous', query: 'Dandelions Ruth B' },
      { id: 'rom-14', moodId: 'romantic', title: 'Golden Hour', artist: 'JVKE', sourceInfo: 'Dreamy Piano Romance', industry: 'English Famous', query: 'Golden Hour JVKE' },
    ],
  },
  {
    id: 'motivation',
    name: 'Motivation & Grind',
    icon: '🔥',
    tagline: 'Exam night power-up, placement prep & unstoppable comeback fuel',
    studentScene: 'MT-2 Night • DSA & Coding Sprint',
    accentGradient: 'from-amber-950/75 via-orange-950/55 to-black/75',
    borderAccent: 'border-amber-400/45 hover:border-amber-300/75',
    badgeClass: 'bg-amber-500/25 text-amber-200 border-amber-400/40',
    mixQuery: 'Kar Har Maidaan Fateh Zinda Bhaag Milkha Hall of Fame Believer Study Motivation',
    songs: [
      { id: 'mot-1', moodId: 'motivation', title: 'Kar Har Maidaan Fateh', artist: 'Sukhwinder Singh & Shreya Ghoshal', sourceInfo: 'Sanju • Pure Goosebumps', industry: 'Bollywood', tag: 'Anthem', query: 'Kar Har Maidaan Fateh Sukhwinder Singh' },
      { id: 'mot-2', moodId: 'motivation', title: 'Zinda', artist: 'Siddharth Mahadevan', sourceInfo: 'Bhaag Milkha Bhaag', industry: 'Bollywood', query: 'Zinda Bhaag Milkha Bhaag Siddharth Mahadevan' },
      { id: 'mot-3', moodId: 'motivation', title: 'Lakshya', artist: 'Shankar Mahadevan', sourceInfo: 'Lakshya', industry: 'Bollywood', query: 'Lakshya Title Track Shankar Mahadevan' },
      { id: 'mot-4', moodId: 'motivation', title: 'Apna Time Aayega', artist: 'Ranveer Singh & DIVINE', sourceInfo: 'Gully Boy', industry: 'Bollywood', query: 'Apna Time Aayega Gully Boy DIVINE' },
      { id: 'mot-5', moodId: 'motivation', title: 'Besabriyaan', artist: 'Armaan Malik', sourceInfo: 'M.S. Dhoni: The Untold Story', industry: 'Bollywood', query: 'Besabriyaan Armaan Malik MS Dhoni' },
      { id: 'mot-6', moodId: 'motivation', title: 'Aarambh Hai Prachand', artist: 'Piyush Mishra', sourceInfo: 'High-Focus Warrior Energy', industry: 'Hindi Singles', tag: 'Power', query: 'Aarambh Hai Prachand Piyush Mishra' },
      { id: 'mot-7', moodId: 'motivation', title: 'Kohinoor', artist: 'DIVINE', sourceInfo: 'Desi Hip-Hop Comeback', industry: 'Hindi Singles', query: 'Kohinoor DIVINE' },
      { id: 'mot-8', moodId: 'motivation', title: 'Aashayein', artist: 'KK & Salim-Sulaiman', sourceInfo: 'Iqbal • Never Give Up Anthem', industry: 'Hindi Singles', query: 'Aashayein Iqbal KK' },
      { id: 'mot-9', moodId: 'motivation', title: 'Hall of Fame', artist: 'The Script ft. will.i.am', sourceInfo: 'No. 1 Exam Comeback Hit', industry: 'English Famous', tag: 'GOAT', query: 'Hall of Fame The Script' },
      { id: 'mot-10', moodId: 'motivation', title: 'Believer', artist: 'Imagine Dragons', sourceInfo: 'Evolve', industry: 'English Famous', query: 'Believer Imagine Dragons' },
      { id: 'mot-11', moodId: 'motivation', title: 'Unstoppable', artist: 'Sia', sourceInfo: 'Confidence Booster', industry: 'English Famous', query: 'Unstoppable Sia' },
      { id: 'mot-12', moodId: 'motivation', title: 'Lose Yourself', artist: 'Eminem', sourceInfo: 'All-Time Grind Classic', industry: 'English Famous', query: 'Lose Yourself Eminem' },
    ],
  },
  {
    id: 'focus',
    name: 'Deep Focus & Coding',
    icon: '💻',
    tagline: '2 AM assignment completion, LeetCode grind & calm headphones zone',
    studentScene: 'Library • Lab Submission • Zero Distraction',
    accentGradient: 'from-cyan-950/75 via-blue-950/55 to-black/75',
    borderAccent: 'border-cyan-400/45 hover:border-cyan-300/75',
    badgeClass: 'bg-cyan-500/25 text-cyan-200 border-cyan-400/40',
    mixQuery: 'Kun Faya Kun Alag Aasmaan Sweater Weather Deep Study Focus Music',
    songs: [
      { id: 'foc-1', moodId: 'focus', title: 'Kun Faya Kun', artist: 'A.R. Rahman, Javed Ali & Mohit Chauhan', sourceInfo: 'Rockstar • Soulful Focus', industry: 'Bollywood', tag: 'Peace', query: 'Kun Faya Kun AR Rahman Rockstar' },
      { id: 'foc-2', moodId: 'focus', title: 'Safarnama', artist: 'Lucky Ali', sourceInfo: 'Tamasha', industry: 'Bollywood', query: 'Safarnama Lucky Ali Tamasha' },
      { id: 'foc-3', moodId: 'focus', title: 'Ilahi (Reprise)', artist: 'Mohit Chauhan', sourceInfo: 'Yeh Jawaani Hai Deewani', industry: 'Bollywood', query: 'Ilahi Reprise Mohit Chauhan' },
      { id: 'foc-4', moodId: 'focus', title: 'Alag Aasmaan', artist: 'Anuv Jain', sourceInfo: 'Soft Acoustic Study Single', industry: 'Hindi Singles', tag: 'Lofi Vibe', query: 'Alag Aasmaan Anuv Jain' },
      { id: 'foc-5', moodId: 'focus', title: 'Kasoor', artist: 'Prateek Kuhad', sourceInfo: 'Indie Chill Single', industry: 'Hindi Singles', query: 'Kasoor Prateek Kuhad' },
      { id: 'foc-6', moodId: 'focus', title: 'Gul', artist: 'Anuv Jain', sourceInfo: 'Acoustic Minimalist', industry: 'Hindi Singles', query: 'Gul Anuv Jain' },
      { id: 'foc-7', moodId: 'focus', title: 'Sweater Weather', artist: 'The Neighbourhood', sourceInfo: 'Late Night Coding Iconic', industry: 'English Famous', query: 'Sweater Weather The Neighbourhood' },
      { id: 'foc-8', moodId: 'focus', title: 'Sunflower', artist: 'Post Malone & Swae Lee', sourceInfo: 'Spider-Verse Chill Flow', industry: 'English Famous', query: 'Sunflower Post Malone Swae Lee' },
      { id: 'foc-9', moodId: 'focus', title: 'Starboy', artist: 'The Weeknd ft. Daft Punk', sourceInfo: 'Dark Neon Coder Mode', industry: 'English Famous', tag: 'Cyber', query: 'Starboy The Weeknd Daft Punk' },
      { id: 'foc-10', moodId: 'focus', title: 'Experience', artist: 'Ludovico Einaudi', sourceInfo: 'Pure Piano Study Flow', industry: 'English Famous', query: 'Experience Ludovico Einaudi' },
    ],
  },
  {
    id: 'heartbreak',
    name: 'Heartbreak & Midnight',
    icon: '💔',
    tagline: '2 AM hostel balcony, heavy feelings & soulful lyrics that hit deep',
    studentScene: '2:00 AM Balcony • Rainy Windowpane',
    accentGradient: 'from-purple-950/75 via-indigo-950/60 to-black/80',
    borderAccent: 'border-purple-400/45 hover:border-purple-300/75',
    badgeClass: 'bg-purple-500/25 text-purple-200 border-purple-400/40',
    mixQuery: 'Channa Mereya Agar Tum Saath Ho Jo Tum Mere Ho Glimpse of Us',
    songs: [
      { id: 'sad-1', moodId: 'heartbreak', title: 'Channa Mereya', artist: 'Arijit Singh & Pritam', sourceInfo: 'Ae Dil Hai Mushkil', industry: 'Bollywood', tag: 'Iconic', query: 'Channa Mereya Arijit Singh' },
      { id: 'sad-2', moodId: 'heartbreak', title: 'Agar Tum Saath Ho', artist: 'Alka Yagnik & Arijit Singh', sourceInfo: 'Tamasha', industry: 'Bollywood', query: 'Agar Tum Saath Ho Tamasha' },
      { id: 'sad-3', moodId: 'heartbreak', title: 'Tujhe Kitna Chahne Lage', artist: 'Arijit Singh', sourceInfo: 'Kabir Singh', industry: 'Bollywood', query: 'Tujhe Kitna Chahne Lage Arijit Singh' },
      { id: 'sad-4', moodId: 'heartbreak', title: 'Phir Bhi Tumko Chaahunga', artist: 'Arijit Singh & Shashaa Tirupati', sourceInfo: 'Half Girlfriend', industry: 'Bollywood', query: 'Phir Bhi Tumko Chaahunga Arijit Singh' },
      { id: 'sad-5', moodId: 'heartbreak', title: 'Jo Tum Mere Ho', artist: 'Anuv Jain', sourceInfo: 'Emotional Indie Single', industry: 'Hindi Singles', tag: 'Indie', query: 'Jo Tum Mere Ho Anuv Jain' },
      { id: 'sad-6', moodId: 'heartbreak', title: 'Tu Hai Kahan', artist: 'AUR', sourceInfo: 'Emotional Indie Single', industry: 'Hindi Singles', query: 'Tu Hai Kahan AUR' },
      { id: 'sad-paro', moodId: 'heartbreak', title: 'Paro', artist: 'Aditya Rikhari', sourceInfo: 'Trending Indie Soul Single', industry: 'Hindi Singles', tag: 'Soul', query: 'Paaro Aditya Rikhari' },
      { id: 'sad-7', moodId: 'heartbreak', title: 'Faasle', artist: 'Aditya Rikhari', sourceInfo: 'Indie Soul Single', industry: 'Hindi Singles', query: 'Faasle Aditya Rikhari' },
      { id: 'sad-8', moodId: 'heartbreak', title: 'Someone You Loved', artist: 'Lewis Capaldi', sourceInfo: 'Global Ballad', industry: 'English Famous', query: 'Someone You Loved Lewis Capaldi' },
      { id: 'sad-9', moodId: 'heartbreak', title: 'Let Her Go', artist: 'Passenger', sourceInfo: 'Acoustic Classic', industry: 'English Famous', query: 'Let Her Go Passenger' },
      { id: 'sad-10', moodId: 'heartbreak', title: 'Glimpse of Us', artist: 'Joji', sourceInfo: 'Midnight Piano Hit', industry: 'English Famous', query: 'Glimpse of Us Joji' },
    ],
  },
  {
    id: 'party',
    name: 'Party & Hostel Hype',
    icon: '🥳',
    tagline: 'Exam over celebration, car speakers full volume & hostel jam!',
    studentScene: 'Exam Over! • Night Out & Squad',
    accentGradient: 'from-fuchsia-950/75 via-violet-950/55 to-black/75',
    borderAccent: 'border-fuchsia-400/45 hover:border-fuchsia-300/75',
    badgeClass: 'bg-fuchsia-500/25 text-fuchsia-200 border-fuchsia-400/40',
    mixQuery: 'Badtameez Dil Tauba Tauba Brown Munde Blinding Lights Levitating Party Mix',
    songs: [
      { id: 'par-1', moodId: 'party', title: 'Badtameez Dil', artist: 'Benny Dayal & Shefali Alvares', sourceInfo: 'Yeh Jawaani Hai Deewani', industry: 'Bollywood', tag: 'Banger', query: 'Badtameez Dil Yeh Jawaani Hai Deewani' },
      { id: 'par-2', moodId: 'party', title: 'Tauba Tauba', artist: 'Karan Aujla', sourceInfo: 'Bad Newz • Dance Anthem', industry: 'Bollywood', query: 'Tauba Tauba Karan Aujla' },
      { id: 'par-3', moodId: 'party', title: 'Ghungroo', artist: 'Arijit Singh & Shilpa Rao', sourceInfo: 'War', industry: 'Bollywood', query: 'Ghungroo Song War Arijit Singh' },
      { id: 'par-4', moodId: 'party', title: 'Kala Chashma', artist: 'Amar Arshi, Badshah & Neha Kakkar', sourceInfo: 'Baar Baar Dekho', industry: 'Bollywood', query: 'Kala Chashma Badshah' },
      { id: 'par-5', moodId: 'party', title: 'Softly', artist: 'Karan Aujla & Ikky', sourceInfo: 'Making Memories', industry: 'Hindi Singles', tag: 'Vibe', query: 'Softly Karan Aujla Ikky' },
      { id: 'par-6', moodId: 'party', title: 'Brown Munde', artist: 'AP Dhillon, Gurinder Gill & Shinda Kahlon', sourceInfo: 'Global Punjabi Single', industry: 'Hindi Singles', query: 'Brown Munde AP Dhillon' },
      { id: 'par-7', moodId: 'party', title: 'Excuses', artist: 'AP Dhillon & Intense', sourceInfo: 'Desi Club Single', industry: 'Hindi Singles', query: 'Excuses AP Dhillon' },
      { id: 'par-8', moodId: 'party', title: 'Blinding Lights', artist: 'The Weeknd', sourceInfo: 'After Hours • Global Synth Hit', industry: 'English Famous', tag: 'No. 1', query: 'Blinding Lights The Weeknd' },
      { id: 'par-9', moodId: 'party', title: 'Levitating', artist: 'Dua Lipa', sourceInfo: 'Future Nostalgia', industry: 'English Famous', query: 'Levitating Dua Lipa' },
      { id: 'par-10', moodId: 'party', title: 'Uptown Funk', artist: 'Mark Ronson ft. Bruno Mars', sourceInfo: 'Ultimate Party Classic', industry: 'English Famous', query: 'Uptown Funk Mark Ronson Bruno Mars' },
    ],
  },
  {
    id: 'calm',
    name: 'Calm, Sukoon & Chai',
    icon: '🌧️',
    tagline: 'Stress relief after heavy lectures, rainy campus breeze & chai break',
    studentScene: 'Upper Canteen Tea • Evening Breeze',
    accentGradient: 'from-emerald-950/75 via-teal-950/55 to-black/75',
    borderAccent: 'border-emerald-400/45 hover:border-emerald-300/75',
    badgeClass: 'bg-emerald-500/25 text-emerald-200 border-emerald-400/40',
    mixQuery: 'Khaabon Ke Parinday Sham Iktara Kho Gaye Hum Kahan Fix You Coldplay',
    songs: [
      { id: 'cal-1', moodId: 'calm', title: 'Khaabon Ke Parinday', artist: 'Mohit Chauhan & Alyssa Mendonsa', sourceInfo: 'Zindagi Na Milegi Dobara', industry: 'Bollywood', tag: 'Sukoon', query: 'Khaabon Ke Parinday ZNMD Mohit Chauhan' },
      { id: 'cal-2', moodId: 'calm', title: 'Iktara', artist: 'Kavita Seth & Amitabh Bhattacharya', sourceInfo: 'Wake Up Sid', industry: 'Bollywood', query: 'Iktara Wake Up Sid Kavita Seth' },
      { id: 'cal-3', moodId: 'calm', title: 'Sham', artist: 'Amit Trivedi & Nikhil D\'Souza', sourceInfo: 'Aisha', industry: 'Bollywood', query: 'Sham Aisha Amit Trivedi Nikhil DSouza' },
      { id: 'cal-4', moodId: 'calm', title: 'Moh Moh Ke Dhaage', artist: 'Papon & Monali Thakur', sourceInfo: 'Dum Laga Ke Haisha', industry: 'Bollywood', query: 'Moh Moh Ke Dhaage Papon' },
      { id: 'cal-5', moodId: 'calm', title: 'Kho Gaye Hum Kahan', artist: 'Jasleen Royal & Prateek Kuhad', sourceInfo: 'Peaceful Breeze', industry: 'Hindi Singles', query: 'Kho Gaye Hum Kahan Jasleen Royal Prateek Kuhad' },
      { id: 'cal-6', moodId: 'calm', title: 'O Sanam', artist: 'Lucky Ali', sourceInfo: 'Timeless Indie Gem', industry: 'Hindi Singles', query: 'O Sanam Lucky Ali' },
      { id: 'cal-7', moodId: 'calm', title: 'cold/mess', artist: 'Prateek Kuhad', sourceInfo: 'Indie Ballad', industry: 'Hindi Singles', query: 'cold mess Prateek Kuhad' },
      { id: 'cal-8', moodId: 'calm', title: 'Yellow', artist: 'Coldplay', sourceInfo: 'Parachutes • Healing Acoustic', industry: 'English Famous', query: 'Yellow Coldplay' },
      { id: 'cal-9', moodId: 'calm', title: 'Fix You', artist: 'Coldplay', sourceInfo: 'X&Y', industry: 'English Famous', query: 'Fix You Coldplay' },
      { id: 'cal-10', moodId: 'calm', title: 'Vienna', artist: 'Billy Joel', sourceInfo: 'Slow Down Reminder', industry: 'English Famous', query: 'Vienna Billy Joel' },
    ],
  },
  {
    id: 'beast',
    name: 'Gym & Beast Mode',
    icon: '💪',
    tagline: 'Heavy sets, PR days, running track & pure adrenaline rush',
    studentScene: 'Hostel Gym • Evening Workout • PR Day',
    accentGradient: 'from-red-950/75 via-rose-950/55 to-black/80',
    borderAccent: 'border-red-400/50 hover:border-red-300/80',
    badgeClass: 'bg-red-500/25 text-red-200 border-red-400/40',
    mixQuery: 'Brothers Anthem Sultan Winning Speech Karan Aujla Till I Collapse Bones Imagine Dragons',
    songs: [
      { id: 'bst-1', moodId: 'beast', title: 'Brothers Anthem', artist: 'Vishal Dadlani', sourceInfo: 'Brothers', industry: 'Bollywood', tag: 'PR Fuel', query: 'Brothers Anthem Vishal Dadlani' },
      { id: 'bst-2', moodId: 'beast', title: 'Sultan Title Track', artist: 'Sukhwinder Singh & Shadab Faridi', sourceInfo: 'Sultan', industry: 'Bollywood', query: 'Sultan Title Track Sukhwinder Singh' },
      { id: 'bst-3', moodId: 'beast', title: 'Malhari', artist: 'Vishal Dadlani', sourceInfo: 'Bajirao Mastani', industry: 'Bollywood', query: 'Malhari Bajirao Mastani Vishal Dadlani' },
      { id: 'bst-4', moodId: 'beast', title: 'Sher Aaya Sher', artist: 'DIVINE', sourceInfo: 'Gully Boy', industry: 'Bollywood', query: 'Sher Aaya Sher DIVINE Gully Boy' },
      { id: 'bst-5', moodId: 'beast', title: 'Winning Speech', artist: 'Karan Aujla & Mxrci', sourceInfo: 'Punjabi Hype Single', industry: 'Hindi Singles', tag: 'Heavy', query: 'Winning Speech Karan Aujla Mxrci' },
      { id: 'bst-6', moodId: 'beast', title: '3:59 AM', artist: 'DIVINE', sourceInfo: 'Punya Paap', industry: 'Hindi Singles', query: '3 59 AM DIVINE' },
      { id: 'bst-7', moodId: 'beast', title: 'Cheques', artist: 'Shubh', sourceInfo: 'Still Rollin', industry: 'Hindi Singles', query: 'Cheques Shubh' },
      { id: 'bst-8', moodId: 'beast', title: 'Bones', artist: 'Imagine Dragons', sourceInfo: 'High Voltage Pop Rock', industry: 'English Famous', query: 'Bones Imagine Dragons' },
      { id: 'bst-9', moodId: 'beast', title: 'Stronger', artist: 'Kanye West', sourceInfo: 'Graduation • Classic Workout', industry: 'English Famous', query: 'Stronger Kanye West' },
      { id: 'bst-10', moodId: 'beast', title: 'Till I Collapse', artist: 'Eminem ft. Nate Dogg', sourceInfo: 'No. 1 Gym Anthem Worldwide', industry: 'English Famous', tag: 'Beast', query: 'Till I Collapse Eminem Nate Dogg' },
    ],
  },
  {
    id: 'nostalgia',
    name: 'Dosti & Campus Memories',
    icon: '🎓',
    tagline: 'Late-night canteen talks, best friends, roadtrips & college yaadein',
    studentScene: 'ABES Campus Yard • Squad Forever',
    accentGradient: 'from-sky-950/75 via-indigo-950/55 to-black/75',
    borderAccent: 'border-sky-400/45 hover:border-sky-300/75',
    badgeClass: 'bg-sky-500/25 text-sky-200 border-sky-400/40',
    mixQuery: 'Tera Yaar Hoon Main Yaaron KK Give Me Some Sunshine See You Again Counting Stars',
    songs: [
      { id: 'nos-1', moodId: 'nostalgia', title: 'Tera Yaar Hoon Main', artist: 'Arijit Singh', sourceInfo: 'Sonu Ke Titu Ki Sweety', industry: 'Bollywood', tag: 'Squad', query: 'Tera Yaar Hoon Main Arijit Singh' },
      { id: 'nos-2', moodId: 'nostalgia', title: 'Give Me Some Sunshine', artist: 'Suraj Jagan & Sharman Joshi', sourceInfo: '3 Idiots • Engineering Classic', industry: 'Bollywood', tag: 'B.Tech GOAT', query: 'Give Me Some Sunshine 3 Idiots' },
      { id: 'nos-3', moodId: 'nostalgia', title: 'Behti Hawa Sa Tha Woh', artist: 'Shaan & Shantanu Moitra', sourceInfo: '3 Idiots', industry: 'Bollywood', query: 'Behti Hawa Sa Tha Woh 3 Idiots' },
      { id: 'nos-4', moodId: 'nostalgia', title: 'Sooraj Dooba Hain', artist: 'Arijit Singh & Aditi Singh Sharma', sourceInfo: 'Roy', industry: 'Bollywood', query: 'Sooraj Dooba Hain Arijit Singh' },
      { id: 'nos-5', moodId: 'nostalgia', title: 'Yaaron', artist: 'KK', sourceInfo: 'Pal • Ultimate Friendship Anthem', industry: 'Hindi Singles', tag: 'Legend', query: 'Yaaron Dosti Badi Hi Haseen Hai KK' },
      { id: 'nos-6', moodId: 'nostalgia', title: 'Pal', artist: 'KK', sourceInfo: 'College Farewell & Memories', industry: 'Hindi Singles', query: 'Hum Rahen Ya Na Rahen Kal KK' },
      { id: 'nos-7', moodId: 'nostalgia', title: 'Purani Jeans', artist: 'Ali Haider', sourceInfo: 'Classic Hostel Nostalgia', industry: 'Hindi Singles', query: 'Purani Jeans Ali Haider' },
      { id: 'nos-8', moodId: 'nostalgia', title: 'Counting Stars', artist: 'OneRepublic', sourceInfo: 'Native', industry: 'English Famous', query: 'Counting Stars OneRepublic' },
      { id: 'nos-9', moodId: 'nostalgia', title: 'See You Again', artist: 'Wiz Khalifa ft. Charlie Puth', sourceInfo: 'Furious 7 Tribute', industry: 'English Famous', query: 'See You Again Wiz Khalifa Charlie Puth' },
      { id: 'nos-10', moodId: 'nostalgia', title: 'A Sky Full of Stars', artist: 'Coldplay', sourceInfo: 'Ghost Stories', industry: 'English Famous', query: 'A Sky Full of Stars Coldplay' },
    ],
  },
  {
    id: 'retro',
    name: 'Golden Oldies & Retro Legends',
    icon: '📻',
    tagline: 'Kishore Kumar, Rafi, Lata, Mukesh, Jagjit Singh & 90s timeless melodies',
    studentScene: 'Chai Break • Late Evening • Timeless Retro Vibes',
    accentGradient: 'from-amber-950/80 via-yellow-950/45 to-stone-950/85',
    borderAccent: 'border-amber-400/50 hover:border-amber-300/80',
    badgeClass: 'bg-amber-500/25 text-amber-200 border-amber-400/40',
    mixQuery: 'Kishore Kumar Mere Sapnon Ki Rani Pal Pal Dil Ke Paas Mohammed Rafi Lata Mangeshkar Lag Ja Gale Mukesh Jagjit Singh',
    songs: [
      { id: 'ret-1', moodId: 'retro', title: 'Mere Sapnon Ki Rani', artist: 'Kishore Kumar', sourceInfo: 'Aradhana (1969) • S.D. Burman', industry: 'Bollywood', tag: 'Legend', featured: true, query: 'Mere Sapnon Ki Rani Kishore Kumar Aradhana' },
      { id: 'ret-2', moodId: 'retro', title: 'Pal Pal Dil Ke Paas', artist: 'Kishore Kumar', sourceInfo: 'Blackmail (1973) • Evergreen Love', industry: 'Bollywood', tag: 'GOAT', featured: true, query: 'Pal Pal Dil Ke Paas Kishore Kumar Blackmail' },
      { id: 'ret-3', moodId: 'retro', title: 'O Mere Dil Ke Chain', artist: 'Kishore Kumar', sourceInfo: 'Mere Jeevan Saathi • R.D. Burman', industry: 'Bollywood', tag: 'Classic', query: 'O Mere Dil Ke Chain Kishore Kumar' },
      { id: 'ret-4', moodId: 'retro', title: 'Yeh Shaam Mastani', artist: 'Kishore Kumar', sourceInfo: 'Kati Patang (1971) • R.D. Burman', industry: 'Bollywood', query: 'Yeh Shaam Mastani Kishore Kumar Kati Patang' },
      { id: 'ret-5', moodId: 'retro', title: 'Chookar Mere Mann Ko', artist: 'Kishore Kumar', sourceInfo: 'Yaarana (1981)', industry: 'Bollywood', query: 'Chookar Mere Mann Ko Kishore Kumar Yaarana' },
      { id: 'ret-6', moodId: 'retro', title: 'Kya Hua Tera Wada', artist: 'Mohammed Rafi & Sushma Shreshtha', sourceInfo: 'Hum Kisise Kum Naheen (1977)', industry: 'Bollywood', tag: 'Iconic', query: 'Kya Hua Tera Wada Mohammed Rafi' },
      { id: 'ret-7', moodId: 'retro', title: 'Chaudhvin Ka Chand Ho', artist: 'Mohammed Rafi', sourceInfo: 'Chaudhvin Ka Chand (1960)', industry: 'Bollywood', query: 'Chaudhvin Ka Chand Ho Mohammed Rafi' },
      { id: 'ret-8', moodId: 'retro', title: 'Aaj Mausam Bada Beimaan Hai', artist: 'Mohammed Rafi', sourceInfo: 'Loafer (1973)', industry: 'Bollywood', query: 'Aaj Mausam Bada Beimaan Hai Mohammed Rafi' },
      { id: 'ret-9', moodId: 'retro', title: 'Abhi Na Jao Chhod Kar', artist: 'Mohammed Rafi & Asha Bhosle', sourceInfo: 'Hum Dono (1961) • Pure Gold', industry: 'Bollywood', tag: 'Duet', query: 'Abhi Na Jao Chhod Kar Mohammed Rafi Asha Bhosle' },
      { id: 'ret-10', moodId: 'retro', title: 'Lag Ja Gale', artist: 'Lata Mangeshkar', sourceInfo: 'Woh Kaun Thi (1964) • Timeless', industry: 'Bollywood', tag: 'Masterpiece', featured: true, query: 'Lag Ja Gale Lata Mangeshkar Woh Kaun Thi' },
      { id: 'ret-11', moodId: 'retro', title: 'Ajeeb Dastan Hai Yeh', artist: 'Lata Mangeshkar', sourceInfo: 'Dil Apna Aur Preet Parai (1960)', industry: 'Bollywood', query: 'Ajeeb Dastan Hai Yeh Lata Mangeshkar' },
      { id: 'ret-12', moodId: 'retro', title: 'Tere Bina Zindagi Se', artist: 'Lata Mangeshkar & Kishore Kumar', sourceInfo: 'Aandhi (1975) • Gulzar & R.D. Burman', industry: 'Bollywood', query: 'Tere Bina Zindagi Se Lata Mangeshkar Kishore Kumar' },
      { id: 'ret-13', moodId: 'retro', title: 'Kahin Door Jab Din Dhal Jaye', artist: 'Mukesh', sourceInfo: 'Anand (1971) • Soulful Classic', industry: 'Bollywood', tag: 'Soulful', query: 'Kahin Door Jab Din Dhal Jaye Mukesh Anand' },
      { id: 'ret-14', moodId: 'retro', title: 'Jeena Yahan Marna Yahan', artist: 'Mukesh', sourceInfo: 'Mera Naam Joker (1970)', industry: 'Bollywood', query: 'Jeena Yahan Marna Yahan Mukesh' },
      { id: 'ret-15', moodId: 'retro', title: 'Jaane Woh Kaise Log The', artist: 'Hemant Kumar', sourceInfo: 'Pyaasa (1957) • Golden Melody', industry: 'Bollywood', query: 'Jaane Woh Kaise Log The Hemant Kumar Pyaasa' },
      { id: 'ret-16', moodId: 'retro', title: 'Tum Ko Dekha To Yeh Khayal Aaya', artist: 'Jagjit Singh & Chitra Singh', sourceInfo: 'Saath Saath (1982) • Ghazal Gold', industry: 'Hindi Singles', tag: 'Ghazal', query: 'Tum Ko Dekha To Yeh Khayal Aaya Jagjit Singh' },
      { id: 'ret-17', moodId: 'retro', title: 'Hothon Se Chhu Lo Tum', artist: 'Jagjit Singh', sourceInfo: 'Prem Geet (1981) • Evergreen Ghazal', industry: 'Hindi Singles', query: 'Hothon Se Chhu Lo Tum Jagjit Singh' },
      { id: 'ret-18', moodId: 'retro', title: 'Pehla Nasha', artist: 'Udit Narayan & Sadhana Sargam', sourceInfo: 'Jo Jeeta Wohi Sikandar (1992)', industry: 'Bollywood', tag: '90s Gold', query: 'Pehla Nasha Udit Narayan Sadhana Sargam' },
      { id: 'ret-19', moodId: 'retro', title: 'Tujhe Dekha To', artist: 'Kumar Sanu & Lata Mangeshkar', sourceInfo: 'DDLJ (1995) • Classic Romance', industry: 'Bollywood', query: 'Tujhe Dekha To Kumar Sanu Lata Mangeshkar DDLJ' },
      { id: 'ret-20', moodId: 'retro', title: 'Chura Liya Hai Tumne Jo Dil Ko', artist: 'Asha Bhosle & Mohammed Rafi', sourceInfo: 'Yaadon Ki Baaraat (1973)', industry: 'Bollywood', query: 'Chura Liya Hai Tumne Jo Dil Ko Asha Bhosle' },
    ],
  },
];

export function shuffleTracks<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function getAllCleanCatalogSongs(): QueueSong[] {
  return STUDENT_MOOD_PLAYLISTS.flatMap((mood) =>
    mood.songs
      .filter((s) => isCleanSong(s))
      .map((s) => ({ ...s, moodId: mood.id, moodName: mood.name, moodIcon: mood.icon }))
  );
}

/**
 * Builds an adaptive clean mix STRICTLY from what the user actually likes/plays.
 * Returns empty if user has zero taste history yet (stops forced 10-song starter lists).
 */
export function buildTasteMixQueue(
  tasteProfile: MusicTasteProfile = EMPTY_TASTE_PROFILE,
  likedSongs: QueueSong[] = [],
  limit = 20
): QueueSong[] {
  const catalog = getAllCleanCatalogSongs();
  const likedClean = likedSongs.filter((s) => isCleanSong(s));
  const summary = summarizeTasteProfile(tasteProfile);
  if (!summary.hasLearnedTaste && likedClean.length === 0) {
    return [];
  }
  const matched = buildTasteMatchedSongs(tasteProfile, catalog, new Set(), limit);
  const combinedMap = new Map<string, QueueSong>();
  [...likedClean, ...matched].forEach((s) => {
    if (!combinedMap.has(s.id)) combinedMap.set(s.id, s);
  });
  return Array.from(combinedMap.values()).slice(0, limit);
}

/**
 * Builds a dynamic, non-fixed INTER-PLAYLIST queue for offline playback by interleaving
 * and shuffling offline-cached tracks across user playlists, Liked Songs, and all 8 mood playlists.
 */
export function buildOfflineInterPlaylistQueue(
  cachedSongIds: Set<string>,
  userPlaylists: UserPersonalPlaylist[] = [],
  likedSongs: QueueSong[] = [],
  tasteProfile: MusicTasteProfile = EMPTY_TASTE_PROFILE,
  excludeIds: Set<string> = new Set(),
  limit = 40
): QueueSong[] {
  const buckets = new Map<string, QueueSong[]>();

  const pushToBucket = (bucketKey: string, song: QueueSong) => {
    if (!song || !song.id || !isCleanSong(song)) return;
    if (excludeIds.has(song.id)) return;
    if (cachedSongIds.size > 0 && !cachedSongIds.has(song.id)) return;
    const arr = buckets.get(bucketKey) || [];
    arr.push(song);
    buckets.set(bucketKey, arr);
  };

  likedSongs.forEach((s) => pushToBucket('liked', { ...s, moodName: s.moodName || 'Liked Songs', moodIcon: s.moodIcon || '💚' }));
  userPlaylists.forEach((pl) =>
    pl.songs.forEach((s) => pushToBucket(`user:${pl.id}`, { ...s, moodName: s.moodName || pl.name, moodIcon: s.moodIcon || '🎧' }))
  );
  STUDENT_MOOD_PLAYLISTS.forEach((mood) =>
    mood.songs.forEach((s) =>
      pushToBucket(`mood:${mood.id}`, { ...s, moodId: mood.id, moodName: mood.name, moodIcon: mood.icon })
    )
  );

  // Shuffle within every playlist bucket AND shuffle bucket order so offline never plays a fixed order
  const bucketQueues = shuffleTracks(Array.from(buckets.values()).map((arr) => shuffleTracks(arr)));
  const mixed: QueueSong[] = [];
  const seen = new Set<string>();
  let idx = 0;
  let progressed = true;

  while (progressed && mixed.length < limit) {
    progressed = false;
    for (const q of bucketQueues) {
      if (idx < q.length && mixed.length < limit) {
        const s = q[idx];
        if (!seen.has(s.id)) {
          seen.add(s.id);
          mixed.push(s);
        }
        progressed = true;
      }
    }
    idx++;
  }

  // Slightly prioritize a couple of taste-matched offline songs near the front while preserving inter-playlist variety
  const tasteTop = buildTasteMatchedSongs(tasteProfile, mixed, new Set(), 4);
  if (tasteTop.length > 0) {
    const rest = mixed.filter((s) => !tasteTop.some((t) => t.id === s.id));
    return shuffleTracks([...tasteTop, ...rest]).slice(0, limit);
  }
  return mixed;
}

export type ChatSongCommandResult =
  | {
      status: 'play';
      mode: 'taste_pick' | 'specific' | 'genre';
      song: QueueSong;
      queue: QueueSong[];
      mood: MoodPlaylist;
    }
  | {
      status: 'disambiguate';
      requestedText: string;
      options: QueueSong[];
    }
  | {
      status: 'ask_taste';
      moods: MoodPlaylist[];
    }
  | {
      status: 'blocked_vulgar';
      requestedText: string;
    }
  | {
      status: 'not_found';
      requestedText: string;
      requestedTitle?: string;
      requestedArtist?: string;
      allowUserRequested?: boolean;
      relatedMood: MoodPlaylist;
      suggestedSongs: QueueSong[];
    };

function normalizeMusicText(str: string): string {
  return str
    .toLowerCase()
    .replace(/paaro/g, 'paro')
    .replace(/jaaniye/g, 'janiye')
    .replace(/baaziyaan/g, 'bajiyaan')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const MOOD_KEYWORDS: Array<{ moodId: MoodId; rx: RegExp }> = [
  { moodId: 'romantic', rx: /\b(romantic|romance|love|crush|pyaar|pyar|dil|ishq|mohabbat|couple|date)\b/i },
  { moodId: 'heartbreak', rx: /\b(sad|heartbreak|breakup|broken|dard|tanhai|cry|ro|rona|emotional|bewafa|alone|midnight)\b/i },
  { moodId: 'beast', rx: /\b(gym|workout|beast|phonk|power|pump|lifting|cardio|aggressive|rage|monster)\b/i },
  { moodId: 'party', rx: /\b(party|dance|dj|club|banger|hype|celebrat|nach|punjabi|bollywood\s*dance)\b/i },
  { moodId: 'motivation', rx: /\b(motivat|grind|hustle|inspir|josh|study\s*hard|success|winner|comeback)\b/i },
  { moodId: 'focus', rx: /\b(focus|study|coding|lofi|lo-fi|instrumental|concentration|deep\s*work)\b/i },
  { moodId: 'calm', rx: /\b(calm|peace|sukoon|chill|relax|soothing|acoustic|soft|morning|breeze)\b/i },
  { moodId: 'nostalgia', rx: /\b(dosti|friend|friends|yaar|yaari|college|campus|hostel|memories|nostalgia|farewell|yaad)\b/i },
  { moodId: 'retro', rx: /\b(old|oldies|retro|classic|classics|vintage|purane|purana|kishore|rafi|lata|asha|mukesh|jagjit|hemant|burman|rd\s*burman|kumar\s*sanu|udit|90s|80s|70s|golden|evergreen|ghazal)\b/i },
];

export function resolveChatSongCommand(
  rawQuery: string,
  tasteProfile: MusicTasteProfile = EMPTY_TASTE_PROFILE
): ChatSongCommandResult | null {
  const trimmed = rawQuery.trim();
  if (!trimmed) return null;

  if (
    /\b(play\s*store|google\s*play|roleplay|screenplay|display|program|algorithm|code|c\+\+|cpp|mt1|mt2|mt-1|mt-2|formula|derive|numerical|syllabus|timetable|attendance|bunk|sgpa|marketplace)\b/i.test(
      trimmed
    ) &&
    !/\b(song|songs|gaana|gana|music|track|playlist)\b/i.test(trimmed)
  ) {
    return null;
  }

  const startsWithPlayVerb =
    /^(?:pls|please|bro|bhai|hey|hi|yar|yaar|ika|ok|acha|sun)?[\s,]*\b(?:play|chalao|chala\s*do|bajao|baja\s*do|sunao|suna\s*do|lagao|laga\s*do)\b/i.test(
      trimmed
    );
  const hasExplicitMusicAction =
    /\b(?:song|songs|gaana|gana|music|track|anthem|tune)\b/i.test(trimmed) &&
    /\b(?:play|chalao|chala|bajao|baja|sunao|suna|lagao|laga|start|listen|put\s+on)\b/i.test(trimmed);

  if (!startsWithPlayVerb && !hasExplicitMusicAction) {
    return null;
  }

  const leadVerbRx =
    /^(?:pls|please|plz|bro|bhai|hey|hi|yar|yaar|ika|ok|acha|achha|sun|zara|jara|ek|koi|bhi|mast|good|best|nice)?[\s,]*(?:play|chalao|chala\s*do|bajao|baja\s*do|sunao|suna\s*do|lagao|laga\s*do|start|put\s+on)\s+/i;
  const tailMusicRx = /\s+\b(?:song|songs|gaana|gana|music|track|tracks|anthem|tune|wala|waala|wali|waali|karo|kardo|krdo|kr|do|de|plz|please)\b/gi;
  const phraseNoVerb = trimmed.replace(leadVerbRx, '').replace(tailMusicRx, ' ').replace(/\s+/g, ' ').trim();

  // Website NEVER picks vulgar songs on generic/random/category prompts; ONLY if user named a specific song title
  const isGenericExplicitCategory =
    !isCleanNonVulgarText(trimmed) &&
    (!phraseNoVerb ||
      /^(?:a|an|any|some|koi|koi\s*bhi)?\s*(?:(?:vulgar|explicit|nsfw|adult|18\+|dirty|ganda|gandi|ashleel|item|bhojpuri|sexy|hot|songs?|gaana|mix|tracks?)\s*)+$/i.test(
        phraseNoVerb
      ));
  if (isGenericExplicitCategory) {
    return { status: 'blocked_vulgar', requestedText: trimmed };
  }

  let parsedArtist = '';
  let parsedTitle = '';
  const kaMatch = phraseNoVerb.match(/^(.{2,40}?)\s+(?:ka|ke|ki)\s+(.{2,60})$/i);
  const byMatch = phraseNoVerb.match(/^(.{2,60}?)\s+(?:by|from)\s+(.{2,40})$/i);
  if (kaMatch && !/\b(koi|any|random|kuch|mood|sad|romantic|party|gym|study|hindi|english|bollywood)\b/i.test(kaMatch[1])) {
    parsedArtist = kaMatch[1].trim();
    parsedTitle = kaMatch[2].trim();
  } else if (byMatch) {
    parsedTitle = byMatch[1].trim();
    parsedArtist = byMatch[2].trim();
  }

  const fillerRx =
    /\b(please|pls|plz|bro|bhai|hey|hi|yaar|yar|ika|ek|koi|bhi|acha|achha|mast|good|best|nice|the|a|an|my|of|this|that|song|songs|gaana|gana|music|track|tracks|anthem|tune|play|chalao|chala|bajao|baja|sunao|suna|lagao|laga|karo|kardo|krdo|kr|kar|do|de|ka|ke|ki|by|from|singer|artist|wala|waala|wali|waali|waley|in|on|chat|portal|site)\b/gi;
  const targetNorm = normalizeMusicText(trimmed.replace(fillerRx, ' '));

  const allEntries = STUDENT_MOOD_PLAYLISTS.flatMap((mood) =>
    mood.songs.filter((s) => isCleanSong(s)).map((s) => ({
      mood,
      song: { ...s, moodId: mood.id, moodName: mood.name, moodIcon: mood.icon },
      titleNorm: normalizeMusicText(s.title),
      artistNorm: normalizeMusicText(s.artist),
    }))
  );
  const allCleanSongs = allEntries.map((e) => e.song);
  const tasteSummary = summarizeTasteProfile(tasteProfile);

  // 1. Generic "play a song" / "play my taste" -> play strictly based on user's learned taste (or invite user to share first preference)
  if (!targetNorm || /^(any|random|kuch|kuchh|anything|some|mix|vibe|shuffle|my\s*taste|for\s*me)+$/.test(targetNorm)) {
    if (tasteSummary.hasLearnedTaste) {
      const tasteMatched = buildTasteMatchedSongs(tasteProfile, allCleanSongs, new Set(), 16);
      const pickedSong = tasteMatched[0];
      if (pickedSong) {
        const pickedMood = STUDENT_MOOD_PLAYLISTS.find((m) => m.id === pickedSong.moodId) || STUDENT_MOOD_PLAYLISTS[0];
        return {
          status: 'play',
          mode: 'taste_pick',
          song: pickedSong,
          queue: tasteMatched,
          mood: pickedMood,
        };
      }
    }
    return {
      status: 'ask_taste',
      moods: STUDENT_MOOD_PLAYLISTS,
    };
  }

  // 2. Score specific song/artist match with famous-hit / disambiguation awareness
  const queryTokens = targetNorm.split(' ').filter((w) => w.length >= 2);
  const parsedTitleNorm = normalizeMusicText(parsedTitle);
  const parsedArtistNorm = normalizeMusicText(parsedArtist);
  const scoredCatalogEntries: Array<{ entry: (typeof allEntries)[number]; score: number }> = [];

  for (const entry of allEntries) {
    let score = 0;
    if (parsedTitleNorm && parsedArtistNorm) {
      const titleHit =
        entry.titleNorm === parsedTitleNorm ||
        (parsedTitleNorm.length >= 4 && entry.titleNorm.includes(parsedTitleNorm)) ||
        (entry.titleNorm.length >= 4 && parsedTitleNorm.includes(entry.titleNorm));
      const artistHit =
        entry.artistNorm.includes(parsedArtistNorm) ||
        parsedArtistNorm.split(' ').some((tok) => tok.length >= 3 && entry.artistNorm.includes(tok));
      if (titleHit && artistHit) {
        score = 150;
      }
    }

    if (score === 0) {
      if (entry.titleNorm === targetNorm) {
        score = 120;
      } else if (targetNorm.length >= 4 && entry.titleNorm.includes(targetNorm)) {
        score = 92;
      } else if (entry.titleNorm.length >= 4 && targetNorm.includes(entry.titleNorm)) {
        score = 88;
      } else {
        const titleTokens = entry.titleNorm.split(' ').filter((w) => w.length >= 2);
        const artistTokens = entry.artistNorm.split(' ').filter((w) => w.length >= 2);
        const matchedTitleTokens = queryTokens.filter((qt) => titleTokens.some((tt) => tt === qt || (qt.length >= 4 && tt.includes(qt))));
        const matchedArtistTokens = queryTokens.filter((qt) => artistTokens.some((at) => at === qt || (qt.length >= 4 && at.includes(qt))));

        if (titleTokens.length > 0 && matchedTitleTokens.length === titleTokens.length && queryTokens.every((qt) => matchedTitleTokens.includes(qt) || matchedArtistTokens.includes(qt))) {
          score = 84;
        } else if (matchedTitleTokens.length >= 2 && matchedTitleTokens.length / Math.max(1, queryTokens.length) >= 0.6) {
          score = 68;
        } else if (matchedTitleTokens.length >= 1 && queryTokens.length === 1) {
          score = 60;
        } else if (
          matchedArtistTokens.length > 0 &&
          matchedTitleTokens.length === 0 &&
          queryTokens.every((qt) => matchedArtistTokens.includes(qt))
        ) {
          score = 60;
        }
      }
    }

    if (score > 0) {
      scoredCatalogEntries.push({ entry, score });
    }
  }

  scoredCatalogEntries.sort((a, b) => b.score - a.score);
  const topCatalog = scoredCatalogEntries[0];

  if (topCatalog && topCatalog.score >= 60) {
    const closeMatches = scoredCatalogEntries.filter(
      (item, idx, arr) =>
        item.score >= Math.max(58, topCatalog.score - 15) &&
        arr.findIndex((other) => other.entry.song.id === item.entry.song.id) === idx
    );

    const isAmbiguousCatalogQuery =
      !parsedArtist &&
      queryTokens.length <= 2 &&
      topCatalog.score < 105 &&
      closeMatches.length >= 2;

    if (isAmbiguousCatalogQuery) {
      return {
        status: 'disambiguate',
        requestedText: trimmed,
        options: closeMatches.slice(0, 4).map((x) => x.entry.song),
      };
    }

    const bestSongEntry = topCatalog.entry;
    const sameMoodClean = bestSongEntry.mood.songs
      .filter((x) => x.id !== bestSongEntry.song.id && isCleanSong(x))
      .map((s) => ({ ...s, moodId: bestSongEntry.mood.id, moodName: bestSongEntry.mood.name, moodIcon: bestSongEntry.mood.icon }));
    return { status: 'play', mode: 'specific', song: bestSongEntry.song, queue: [bestSongEntry.song, ...sameMoodClean], mood: bestSongEntry.mood };
  }

  // 3. Genre / Mood / Industry request
  const matchedMoodRule = MOOD_KEYWORDS.find((m) => m.rx.test(targetNorm));
  const industryMatch = /\bbollywood\b/i.test(targetNorm)
    ? 'Bollywood'
    : /\bhindi\b/i.test(targetNorm)
    ? 'Hindi Singles'
    : /\benglish\b/i.test(targetNorm)
    ? 'English Famous'
    : null;

  const isBareGenreRequest =
    (matchedMoodRule && queryTokens.every((qt) => matchedMoodRule.rx.test(qt) || /^(song|vibe|mood|mix|hit|hits|english|hindi|bollywood)$/.test(qt))) ||
    (industryMatch && queryTokens.length <= 2);

  if (isBareGenreRequest && matchedMoodRule) {
    const targetMood = STUDENT_MOOD_PLAYLISTS.find((m) => m.id === matchedMoodRule.moodId) || STUDENT_MOOD_PLAYLISTS[0];
    const cleanMoodSongs = targetMood.songs.filter(isCleanSong);
    const pickedRaw = cleanMoodSongs[Math.floor(Math.random() * cleanMoodSongs.length)] || targetMood.songs[0];
    const picked: QueueSong = { ...pickedRaw, moodId: targetMood.id, moodName: targetMood.name, moodIcon: targetMood.icon };
    const queue = [picked, ...shuffleTracks(cleanMoodSongs.filter((x) => x.id !== picked.id)).map((s) => ({ ...s, moodId: targetMood.id, moodName: targetMood.name, moodIcon: targetMood.icon }))];
    return { status: 'play', mode: 'genre', song: picked, queue, mood: targetMood };
  }

  if (isBareGenreRequest && industryMatch) {
    const indEntries = allEntries.filter((e) => e.song.industry === industryMatch);
    const picked = indEntries[Math.floor(Math.random() * indEntries.length)] || allEntries[0];
    const queue = [picked.song, ...shuffleTracks(indEntries.filter((e) => e.song.id !== picked.song.id).map((e) => e.song))];
    return { status: 'play', mode: 'genre', song: picked.song, queue, mood: picked.mood };
  }

  // 4. Specific external song requested -> resolve via live API + surface related clean suggestions
  let relatedMood: MoodPlaylist | undefined = matchedMoodRule
    ? STUDENT_MOOD_PLAYLISTS.find((m) => m.id === matchedMoodRule.moodId)
    : undefined;

  if (!relatedMood) {
    const artistHintEntry = allEntries.find((entry) =>
      queryTokens.some((qt) => qt.length >= 4 && entry.artistNorm.split(' ').some((at) => at === qt || at.includes(qt)))
    );
    if (artistHintEntry) {
      relatedMood = artistHintEntry.mood;
    } else if (tasteSummary.hasLearnedTaste && tasteSummary.topMoods[0]) {
      relatedMood = STUDENT_MOOD_PLAYLISTS.find((m) => m.id === tasteSummary.topMoods[0]);
    } else {
      relatedMood = STUDENT_MOOD_PLAYLISTS.find((m) => m.id === 'calm') || STUDENT_MOOD_PLAYLISTS[0];
    }
  }

  const finalMood = relatedMood || STUDENT_MOOD_PLAYLISTS[0];
  const suggestedSongs = finalMood.songs
    .filter(isCleanSong)
    .slice(0, 5)
    .map((s) => ({ ...s, moodId: finalMood.id, moodName: finalMood.name, moodIcon: finalMood.icon }));

  const cleanPhraseNorm = normalizeMusicText(
    phraseNoVerb.replace(/^(?:please|pls|plz|bhai|bro|ek|koi|acha|achha|zara|jara)\s+/i, '')
  );
  const cleanRequestedText = (cleanPhraseNorm || targetNorm).replace(/\b\w/g, (c) => c.toUpperCase());
  const cleanParsedArtist = normalizeMusicText(parsedArtist).replace(/\b\w/g, (c) => c.toUpperCase());
  const cleanParsedTitle = normalizeMusicText(parsedTitle).replace(/\b\w/g, (c) => c.toUpperCase());

  return {
    status: 'not_found',
    requestedText: cleanRequestedText,
    requestedTitle: cleanParsedTitle || cleanRequestedText,
    requestedArtist: cleanParsedArtist || undefined,
    allowUserRequested: Boolean(cleanPhraseNorm || targetNorm),
    relatedMood: finalMood,
    suggestedSongs,
  };
}

export interface ExternalTrackCandidate {
  previewUrl?: string;
  youtubeVideoId?: string;
  artworkUrl?: string;
  trackName: string;
  artistName: string;
  collectionName?: string;
  durationSec?: number;
  peakStartSec?: number;
  clipDurationSec?: number;
  sourceProvider?: 'jiosaavn' | 'youtube' | 'itunes';
}

export type ExternalSearchDisambiguation =
  | { kind: 'exact'; pick: ExternalTrackCandidate; pool: ExternalTrackCandidate[] }
  | { kind: 'disambiguate'; options: ExternalTrackCandidate[] };

/**
 * Picks a famous exact track right away when clear, or returns disambiguation options
 * when multiple genuinely different clean tracks match an ambiguous song query.
 */
export function rankExternalSearchOptions(
  requestedTitle: string,
  requestedArtist: string | undefined,
  rawCandidates: ExternalTrackCandidate[],
  allowUserRequested = false
): ExternalSearchDisambiguation | null {
  const cleanList: ExternalTrackCandidate[] = [];
  const seen = new Set<string>();

  for (const cand of rawCandidates) {
    if (!cand || (!cand.previewUrl && !cand.youtubeVideoId)) continue;
    if (!allowUserRequested && !isCleanNonVulgarText(`${cand.trackName} ${cand.artistName} ${cand.collectionName || ''}`)) continue;
    const tNorm = normalizeMusicText(cand.trackName);
    const aNorm = normalizeMusicText(cand.artistName).split(',')[0].trim();
    if (!tNorm) continue;
    const dedupKey = `${tNorm}::${aNorm}`;
    if (seen.has(dedupKey)) continue;
    seen.add(dedupKey);
    cleanList.push(cand);
  }

  if (cleanList.length === 0) return null;

  const isRemakeVariant = (c: ExternalTrackCandidate) => {
    const hay = `${c.trackName} ${c.collectionName || ''} ${c.artistName}`.toLowerCase();
    const reqCombined = `${requestedTitle} ${requestedArtist || ''}`.toLowerCase();
    return ['remix', 'lofi', 'lo-fi', 'slowed', 'reverb', 'karaoke', 'instrumental', 'cover', '8d', 'mashup', 'unplugged', 'reprise', 'recreated', 'recreation', 'remake', 'mixtape', 'medley', 'acoustic', 'female version', 'male version', 'sad version', 'club mix', '2.0', 'reloaded']
      .some((m) => hay.includes(m) && !reqCombined.includes(m));
  };

  // Always sort Original tracks strictly before remakes/lofi/covers when user did not request a remake
  cleanList.sort((a, b) => {
    const aRemake = isRemakeVariant(a) ? 1 : 0;
    const bRemake = isRemakeVariant(b) ? 1 : 0;
    if (aRemake !== bRemake) return aRemake - bRemake;
    return 0;
  });

  const reqTitleNorm = normalizeMusicText(requestedTitle);
  const reqArtistNorm = normalizeMusicText(requestedArtist || '');
  const reqTokens = reqTitleNorm.split(' ').filter((w) => w.length >= 2);

  if (reqArtistNorm || cleanList.length === 1) {
    return { kind: 'exact', pick: cleanList[0], pool: cleanList };
  }

  const stripSubtitle = (norm: string) =>
    norm.replace(/\b(from|lofi|lo fi|slowed|reverb|remix|unplugged|version|reprise|acoustic)\b.*$/i, '').trim();

  const topTitleClean = stripSubtitle(normalizeMusicText(cleanList[0].trackName));
  const secondTitleClean = stripSubtitle(normalizeMusicText(cleanList[1].trackName));
  const topArtistFirst = normalizeMusicText(cleanList[0].artistName).split(' ')[0] || '';
  const secondArtistFirst = normalizeMusicText(cleanList[1].artistName).split(' ')[0] || '';

  const exactTopHit =
    topTitleClean === reqTitleNorm ||
    (reqTitleNorm.length >= 5 && cleanList[0].trackName.toLowerCase().startsWith(requestedTitle.toLowerCase()));

  // Famous exact hit: exact full title match with >=2 words plays original #1 right away instead of getting tripped by covers
  if (exactTopHit && reqTokens.length >= 2) {
    return { kind: 'exact', pick: cleanList[0], pool: cleanList };
  }

  // Confused / broad query (e.g. 1-2 word partial phrase OR distinct top results with different artists/titles)
  const distinctOptions = cleanList.filter((item, idx) => {
    if (idx === 0) return true;
    const curTitle = stripSubtitle(normalizeMusicText(item.trackName));
    const curArtist = normalizeMusicText(item.artistName);
    return curTitle !== topTitleClean || !curArtist.includes(topArtistFirst);
  });

  if (distinctOptions.length >= 2 && (!exactTopHit || reqTokens.length <= 2)) {
    return { kind: 'disambiguate', options: distinctOptions.slice(0, 4) };
  }

  return { kind: 'exact', pick: cleanList[0], pool: cleanList };
}
