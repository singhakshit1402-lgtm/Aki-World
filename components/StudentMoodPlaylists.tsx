'use client';

import React, { useMemo, useState } from 'react';

export type SongIndustry = 'Bollywood' | 'Hindi Singles' | 'English Famous';

export type MoodId =
  | 'romantic'
  | 'motivation'
  | 'focus'
  | 'heartbreak'
  | 'party'
  | 'calm'
  | 'beast'
  | 'nostalgia';

export interface PlaylistSong {
  id: string;
  title: string;
  artist: string;
  sourceInfo: string;
  industry: SongIndustry;
  tag?: string;
  featured?: boolean;
  query: string;
}

export type LoopMode = 'all' | 'one' | 'off';

export type QueueSong = PlaylistSong & {
  moodName?: string;
  moodIcon?: string;
  artworkUrl?: string;
};

export interface UserPersonalPlaylist {
  name: string;
  songs: QueueSong[];
  updatedAt?: string;
}

export interface PlayingTrackInfo {
  song: QueueSong;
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
      {
        id: 'rom-1',
        title: 'Ishq Di Bajiyaan',
        artist: 'Diljit Dosanjh',
        sourceInfo: 'Soorma • Must-Play Romantic Anthem',
        industry: 'Bollywood',
        tag: '🔥 MUST PLAY',
        featured: true,
        query: 'Ishq Di Baaziyaan Diljit Dosanjh Soorma',
      },
      {
        id: 'rom-dilruba',
        title: 'Dilruba Dilnasheen',
        artist: 'Rito Riba',
        sourceInfo: 'Dilfek • Trending Viral Hit',
        industry: 'Hindi Singles',
        tag: '🔥 TRENDING',
        featured: true,
        query: 'Dilruba Dilnasheen Rito Riba Dilfek Play DMF',
      },
      {
        id: 'rom-2',
        title: 'Tum Se Hi',
        artist: 'Mohit Chauhan',
        sourceInfo: 'Jab We Met',
        industry: 'Bollywood',
        tag: 'Evergreen',
        query: 'Tum Se Hi Mohit Chauhan Jab We Met',
      },
      {
        id: 'rom-3',
        title: 'Apna Bana Le',
        artist: 'Arijit Singh & Sachin-Jigar',
        sourceInfo: 'Bhediya',
        industry: 'Bollywood',
        query: 'Apna Bana Le Arijit Singh Bhediya',
      },
      {
        id: 'rom-4',
        title: 'Kesariya',
        artist: 'Arijit Singh & Pritam',
        sourceInfo: 'Brahmāstra',
        industry: 'Bollywood',
        query: 'Kesariya Arijit Singh Brahmastra',
      },
      {
        id: 'rom-5',
        title: 'Tera Ban Jaunga',
        artist: 'Akhil Sachdeva & Tulsi Kumar',
        sourceInfo: 'Kabir Singh',
        industry: 'Bollywood',
        query: 'Tera Ban Jaunga Akhil Sachdeva Tulsi Kumar',
      },
      {
        id: 'rom-6',
        title: 'Raataan Lambiyan',
        artist: 'Jubin Nautiyal & Asees Kaur',
        sourceInfo: 'Shershaah',
        industry: 'Bollywood',
        query: 'Raataan Lambiyan Jubin Nautiyal Shershaah',
      },
      {
        id: 'rom-janiye',
        title: 'Janiye',
        artist: 'Vishal Mishra & Rashmeet Kaur',
        sourceInfo: 'Chor Nikal Ke Bhaga • Soulful Viral Hit',
        industry: 'Bollywood',
        tag: '✨ SOULFUL',
        featured: true,
        query: 'Jaaniye Vishal Mishra Chor Nikal Ke Bhaga',
      },
      {
        id: 'rom-7',
        title: 'Ishq',
        artist: 'Faheem Abdullah & Rauhan Malik',
        sourceInfo: 'Viral Indie Single',
        industry: 'Hindi Singles',
        tag: 'Trending',
        query: 'Ishq Faheem Abdullah Rauhan Malik Lost Found',
      },
      {
        id: 'rom-8',
        title: 'Husn',
        artist: 'Anuv Jain',
        sourceInfo: 'Acoustic Indie Single',
        industry: 'Hindi Singles',
        query: 'Husn Anuv Jain Official',
      },
      {
        id: 'rom-9',
        title: 'Heeriye',
        artist: 'Jasleen Royal ft. Arijit Singh',
        sourceInfo: 'Indie Romance Single',
        industry: 'Hindi Singles',
        query: 'Heeriye Jasleen Royal Arijit Singh',
      },
      {
        id: 'rom-10',
        title: 'Maan Meri Jaan',
        artist: 'King',
        sourceInfo: 'Champagne Talk',
        industry: 'Hindi Singles',
        query: 'Maan Meri Jaan King',
      },
      {
        id: 'rom-11',
        title: 'Until I Found You',
        artist: 'Stephen Sanchez',
        sourceInfo: 'Global Classic Love Hit',
        industry: 'English Famous',
        tag: 'Classic',
        query: 'Until I Found You Stephen Sanchez',
      },
      {
        id: 'rom-12',
        title: 'Perfect',
        artist: 'Ed Sheeran',
        sourceInfo: 'Divide Album',
        industry: 'English Famous',
        query: 'Perfect Ed Sheeran',
      },
      {
        id: 'rom-13',
        title: 'Dandelions',
        artist: 'Ruth B.',
        sourceInfo: 'Global Viral Romantic',
        industry: 'English Famous',
        query: 'Dandelions Ruth B',
      },
      {
        id: 'rom-14',
        title: 'Golden Hour',
        artist: 'JVKE',
        sourceInfo: 'Dreamy Piano Romance',
        industry: 'English Famous',
        query: 'Golden Hour JVKE',
      },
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
      {
        id: 'mot-1',
        title: 'Kar Har Maidaan Fateh',
        artist: 'Sukhwinder Singh & Shreya Ghoshal',
        sourceInfo: 'Sanju • Pure Goosebumps',
        industry: 'Bollywood',
        tag: 'Anthem',
        query: 'Kar Har Maidaan Fateh Sukhwinder Singh',
      },
      {
        id: 'mot-2',
        title: 'Zinda',
        artist: 'Siddharth Mahadevan',
        sourceInfo: 'Bhaag Milkha Bhaag',
        industry: 'Bollywood',
        query: 'Zinda Bhaag Milkha Bhaag Siddharth Mahadevan',
      },
      {
        id: 'mot-3',
        title: 'Lakshya',
        artist: 'Shankar Mahadevan',
        sourceInfo: 'Lakshya',
        industry: 'Bollywood',
        query: 'Lakshya Title Track Shankar Mahadevan',
      },
      {
        id: 'mot-4',
        title: 'Apna Time Aayega',
        artist: 'Ranveer Singh & DIVINE',
        sourceInfo: 'Gully Boy',
        industry: 'Bollywood',
        query: 'Apna Time Aayega Gully Boy DIVINE',
      },
      {
        id: 'mot-5',
        title: 'Besabriyaan',
        artist: 'Armaan Malik',
        sourceInfo: 'M.S. Dhoni: The Untold Story',
        industry: 'Bollywood',
        query: 'Besabriyaan Armaan Malik MS Dhoni',
      },
      {
        id: 'mot-6',
        title: 'Aarambh Hai Prachand',
        artist: 'Piyush Mishra',
        sourceInfo: 'High-Focus Warrior Energy',
        industry: 'Hindi Singles',
        tag: 'Power',
        query: 'Aarambh Hai Prachand Piyush Mishra',
      },
      {
        id: 'mot-7',
        title: 'Kohinoor',
        artist: 'DIVINE',
        sourceInfo: 'Desi Hip-Hop Comeback',
        industry: 'Hindi Singles',
        query: 'Kohinoor DIVINE',
      },
      {
        id: 'mot-8',
        title: 'Aashayein',
        artist: 'KK & Salim-Sulaiman',
        sourceInfo: 'Iqbal • Never Give Up Anthem',
        industry: 'Hindi Singles',
        query: 'Aashayein Iqbal KK',
      },
      {
        id: 'mot-9',
        title: 'Hall of Fame',
        artist: 'The Script ft. will.i.am',
        sourceInfo: 'No. 1 Exam Comeback Hit',
        industry: 'English Famous',
        tag: 'GOAT',
        query: 'Hall of Fame The Script',
      },
      {
        id: 'mot-10',
        title: 'Believer',
        artist: 'Imagine Dragons',
        sourceInfo: 'Evolve',
        industry: 'English Famous',
        query: 'Believer Imagine Dragons',
      },
      {
        id: 'mot-11',
        title: 'Unstoppable',
        artist: 'Sia',
        sourceInfo: 'Confidence Booster',
        industry: 'English Famous',
        query: 'Unstoppable Sia',
      },
      {
        id: 'mot-12',
        title: 'Lose Yourself',
        artist: 'Eminem',
        sourceInfo: 'All-Time Grind Classic',
        industry: 'English Famous',
        query: 'Lose Yourself Eminem',
      },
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
      {
        id: 'foc-1',
        title: 'Kun Faya Kun',
        artist: 'A.R. Rahman, Javed Ali & Mohit Chauhan',
        sourceInfo: 'Rockstar • Soulful Focus',
        industry: 'Bollywood',
        tag: 'Peace',
        query: 'Kun Faya Kun AR Rahman Rockstar',
      },
      {
        id: 'foc-2',
        title: 'Safarnama',
        artist: 'Lucky Ali',
        sourceInfo: 'Tamasha',
        industry: 'Bollywood',
        query: 'Safarnama Lucky Ali Tamasha',
      },
      {
        id: 'foc-3',
        title: 'Ilahi (Reprise)',
        artist: 'Mohit Chauhan',
        sourceInfo: 'Yeh Jawaani Hai Deewani',
        industry: 'Bollywood',
        query: 'Ilahi Reprise Mohit Chauhan',
      },
      {
        id: 'foc-4',
        title: 'Alag Aasmaan',
        artist: 'Anuv Jain',
        sourceInfo: 'Soft Acoustic Study Single',
        industry: 'Hindi Singles',
        tag: 'Lofi Vibe',
        query: 'Alag Aasmaan Anuv Jain',
      },
      {
        id: 'foc-5',
        title: 'Kasoor',
        artist: 'Prateek Kuhad',
        sourceInfo: 'Indie Chill Single',
        industry: 'Hindi Singles',
        query: 'Kasoor Prateek Kuhad',
      },
      {
        id: 'foc-6',
        title: 'Gul',
        artist: 'Anuv Jain',
        sourceInfo: 'Acoustic Minimalist',
        industry: 'Hindi Singles',
        query: 'Gul Anuv Jain',
      },
      {
        id: 'foc-7',
        title: 'Sweater Weather',
        artist: 'The Neighbourhood',
        sourceInfo: 'Late Night Coding Iconic',
        industry: 'English Famous',
        query: 'Sweater Weather The Neighbourhood',
      },
      {
        id: 'foc-8',
        title: 'Sunflower',
        artist: 'Post Malone & Swae Lee',
        sourceInfo: 'Spider-Verse Chill Flow',
        industry: 'English Famous',
        query: 'Sunflower Post Malone Swae Lee',
      },
      {
        id: 'foc-9',
        title: 'Starboy',
        artist: 'The Weeknd ft. Daft Punk',
        sourceInfo: 'Dark Neon Coder Mode',
        industry: 'English Famous',
        tag: 'Cyber',
        query: 'Starboy The Weeknd Daft Punk',
      },
      {
        id: 'foc-10',
        title: 'Experience',
        artist: 'Ludovico Einaudi',
        sourceInfo: 'Pure Piano Study Flow',
        industry: 'English Famous',
        query: 'Experience Ludovico Einaudi',
      },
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
      {
        id: 'sad-1',
        title: 'Channa Mereya',
        artist: 'Arijit Singh & Pritam',
        sourceInfo: 'Ae Dil Hai Mushkil',
        industry: 'Bollywood',
        tag: 'Iconic',
        query: 'Channa Mereya Arijit Singh',
      },
      {
        id: 'sad-2',
        title: 'Agar Tum Saath Ho',
        artist: 'Alka Yagnik & Arijit Singh',
        sourceInfo: 'Tamasha',
        industry: 'Bollywood',
        query: 'Agar Tum Saath Ho Tamasha',
      },
      {
        id: 'sad-3',
        title: 'Tujhe Kitna Chahne Lage',
        artist: 'Arijit Singh',
        sourceInfo: 'Kabir Singh',
        industry: 'Bollywood',
        query: 'Tujhe Kitna Chahne Lage Arijit Singh',
      },
      {
        id: 'sad-4',
        title: 'Phir Bhi Tumko Chaahunga',
        artist: 'Arijit Singh & Shashaa Tirupati',
        sourceInfo: 'Half Girlfriend',
        industry: 'Bollywood',
        query: 'Phir Bhi Tumko Chaahunga Arijit Singh',
      },
      {
        id: 'sad-5',
        title: 'Jo Tum Mere Ho',
        artist: 'Anuv Jain',
        sourceInfo: 'Viral Emotional Single',
        industry: 'Hindi Singles',
        tag: 'Viral',
        query: 'Jo Tum Mere Ho Anuv Jain',
      },
      {
        id: 'sad-6',
        title: 'Tu Hai Kahan',
        artist: 'AUR',
        sourceInfo: 'Emotional Indie Single',
        industry: 'Hindi Singles',
        query: 'Tu Hai Kahan AUR',
      },
      {
        id: 'sad-paro',
        title: 'Paro',
        artist: 'Aditya Rikhari',
        sourceInfo: 'Trending Indie Soul Single',
        industry: 'Hindi Singles',
        tag: '🔥 VIRAL',
        featured: true,
        query: 'Paaro Aditya Rikhari',
      },
      {
        id: 'sad-7',
        title: 'Faasle',
        artist: 'Aditya Rikhari',
        sourceInfo: 'Indie Soul Single',
        industry: 'Hindi Singles',
        query: 'Faasle Aditya Rikhari',
      },
      {
        id: 'sad-8',
        title: 'Someone You Loved',
        artist: 'Lewis Capaldi',
        sourceInfo: 'Global Ballad',
        industry: 'English Famous',
        query: 'Someone You Loved Lewis Capaldi',
      },
      {
        id: 'sad-9',
        title: 'Let Her Go',
        artist: 'Passenger',
        sourceInfo: 'Acoustic Classic',
        industry: 'English Famous',
        query: 'Let Her Go Passenger',
      },
      {
        id: 'sad-10',
        title: 'Glimpse of Us',
        artist: 'Joji',
        sourceInfo: 'Midnight Piano Hit',
        industry: 'English Famous',
        query: 'Glimpse of Us Joji',
      },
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
      {
        id: 'par-1',
        title: 'Badtameez Dil',
        artist: 'Benny Dayal & Shefali Alvares',
        sourceInfo: 'Yeh Jawaani Hai Deewani',
        industry: 'Bollywood',
        tag: 'Banger',
        query: 'Badtameez Dil Yeh Jawaani Hai Deewani',
      },
      {
        id: 'par-2',
        title: 'Tauba Tauba',
        artist: 'Karan Aujla',
        sourceInfo: 'Bad Newz • Dance Anthem',
        industry: 'Bollywood',
        query: 'Tauba Tauba Karan Aujla',
      },
      {
        id: 'par-3',
        title: 'Ghungroo',
        artist: 'Arijit Singh & Shilpa Rao',
        sourceInfo: 'War',
        industry: 'Bollywood',
        query: 'Ghungroo Song War Arijit Singh',
      },
      {
        id: 'par-4',
        title: 'Kala Chashma',
        artist: 'Amar Arshi, Badshah & Neha Kakkar',
        sourceInfo: 'Baar Baar Dekho',
        industry: 'Bollywood',
        query: 'Kala Chashma Badshah',
      },
      {
        id: 'par-5',
        title: 'Softly',
        artist: 'Karan Aujla & Ikky',
        sourceInfo: 'Making Memories',
        industry: 'Hindi Singles',
        tag: 'Vibe',
        query: 'Softly Karan Aujla Ikky',
      },
      {
        id: 'par-6',
        title: 'Brown Munde',
        artist: 'AP Dhillon, Gurinder Gill & Shinda Kahlon',
        sourceInfo: 'Global Punjabi Single',
        industry: 'Hindi Singles',
        query: 'Brown Munde AP Dhillon',
      },
      {
        id: 'par-7',
        title: 'Excuses',
        artist: 'AP Dhillon & Intense',
        sourceInfo: 'Desi Club Single',
        industry: 'Hindi Singles',
        query: 'Excuses AP Dhillon',
      },
      {
        id: 'par-8',
        title: 'Blinding Lights',
        artist: 'The Weeknd',
        sourceInfo: 'After Hours • Global Synth Hit',
        industry: 'English Famous',
        tag: 'No. 1',
        query: 'Blinding Lights The Weeknd',
      },
      {
        id: 'par-9',
        title: 'Levitating',
        artist: 'Dua Lipa',
        sourceInfo: 'Future Nostalgia',
        industry: 'English Famous',
        query: 'Levitating Dua Lipa',
      },
      {
        id: 'par-10',
        title: 'Uptown Funk',
        artist: 'Mark Ronson ft. Bruno Mars',
        sourceInfo: 'Ultimate Party Classic',
        industry: 'English Famous',
        query: 'Uptown Funk Mark Ronson Bruno Mars',
      },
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
      {
        id: 'cal-1',
        title: 'Khaabon Ke Parinday',
        artist: 'Mohit Chauhan & Alyssa Mendonsa',
        sourceInfo: 'Zindagi Na Milegi Dobara',
        industry: 'Bollywood',
        tag: 'Sukoon',
        query: 'Khaabon Ke Parinday ZNMD Mohit Chauhan',
      },
      {
        id: 'cal-2',
        title: 'Iktara',
        artist: 'Kavita Seth & Amitabh Bhattacharya',
        sourceInfo: 'Wake Up Sid',
        industry: 'Bollywood',
        query: 'Iktara Wake Up Sid Kavita Seth',
      },
      {
        id: 'cal-3',
        title: 'Sham',
        artist: 'Amit Trivedi & Nikhil D\'Souza',
        sourceInfo: 'Aisha',
        industry: 'Bollywood',
        query: 'Sham Aisha Amit Trivedi Nikhil DSouza',
      },
      {
        id: 'cal-4',
        title: 'Moh Moh Ke Dhaage',
        artist: 'Papon & Monali Thakur',
        sourceInfo: 'Dum Laga Ke Haisha',
        industry: 'Bollywood',
        query: 'Moh Moh Ke Dhaage Papon',
      },
      {
        id: 'cal-5',
        title: 'Kho Gaye Hum Kahan',
        artist: 'Jasleen Royal & Prateek Kuhad',
        sourceInfo: 'Peaceful Breeze',
        industry: 'Hindi Singles',
        query: 'Kho Gaye Hum Kahan Jasleen Royal Prateek Kuhad',
      },
      {
        id: 'cal-6',
        title: 'O Sanam',
        artist: 'Lucky Ali',
        sourceInfo: 'Timeless Indie Gem',
        industry: 'Hindi Singles',
        query: 'O Sanam Lucky Ali',
      },
      {
        id: 'cal-7',
        title: 'cold/mess',
        artist: 'Prateek Kuhad',
        sourceInfo: 'Indie Ballad',
        industry: 'Hindi Singles',
        query: 'cold mess Prateek Kuhad',
      },
      {
        id: 'cal-8',
        title: 'Yellow',
        artist: 'Coldplay',
        sourceInfo: 'Parachutes • Healing Acoustic',
        industry: 'English Famous',
        query: 'Yellow Coldplay',
      },
      {
        id: 'cal-9',
        title: 'Fix You',
        artist: 'Coldplay',
        sourceInfo: 'X&Y',
        industry: 'English Famous',
        query: 'Fix You Coldplay',
      },
      {
        id: 'cal-10',
        title: 'Vienna',
        artist: 'Billy Joel',
        sourceInfo: 'Slow Down Reminder',
        industry: 'English Famous',
        query: 'Vienna Billy Joel',
      },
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
      {
        id: 'bst-1',
        title: 'Brothers Anthem',
        artist: 'Vishal Dadlani',
        sourceInfo: 'Brothers',
        industry: 'Bollywood',
        tag: 'PR Fuel',
        query: 'Brothers Anthem Vishal Dadlani',
      },
      {
        id: 'bst-2',
        title: 'Sultan Title Track',
        artist: 'Sukhwinder Singh & Shadab Faridi',
        sourceInfo: 'Sultan',
        industry: 'Bollywood',
        query: 'Sultan Title Track Sukhwinder Singh',
      },
      {
        id: 'bst-3',
        title: 'Malhari',
        artist: 'Vishal Dadlani',
        sourceInfo: 'Bajirao Mastani',
        industry: 'Bollywood',
        query: 'Malhari Bajirao Mastani Vishal Dadlani',
      },
      {
        id: 'bst-4',
        title: 'Sher Aaya Sher',
        artist: 'DIVINE',
        sourceInfo: 'Gully Boy',
        industry: 'Bollywood',
        query: 'Sher Aaya Sher DIVINE Gully Boy',
      },
      {
        id: 'bst-5',
        title: 'Winning Speech',
        artist: 'Karan Aujla & Mxrci',
        sourceInfo: 'Punjabi Hype Single',
        industry: 'Hindi Singles',
        tag: 'Heavy',
        query: 'Winning Speech Karan Aujla Mxrci',
      },
      {
        id: 'bst-6',
        title: '3:59 AM',
        artist: 'DIVINE',
        sourceInfo: 'Punya Paap',
        industry: 'Hindi Singles',
        query: '3 59 AM DIVINE',
      },
      {
        id: 'bst-7',
        title: 'Cheques',
        artist: 'Shubh',
        sourceInfo: 'Still Rollin',
        industry: 'Hindi Singles',
        query: 'Cheques Shubh',
      },
      {
        id: 'bst-8',
        title: 'Bones',
        artist: 'Imagine Dragons',
        sourceInfo: 'High Voltage Pop Rock',
        industry: 'English Famous',
        query: 'Bones Imagine Dragons',
      },
      {
        id: 'bst-9',
        title: 'Stronger',
        artist: 'Kanye West',
        sourceInfo: 'Graduation • Classic Workout',
        industry: 'English Famous',
        query: 'Stronger Kanye West',
      },
      {
        id: 'bst-10',
        title: 'Till I Collapse',
        artist: 'Eminem ft. Nate Dogg',
        sourceInfo: 'No. 1 Gym Anthem Worldwide',
        industry: 'English Famous',
        tag: 'Beast',
        query: 'Till I Collapse Eminem Nate Dogg',
      },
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
      {
        id: 'nos-1',
        title: 'Tera Yaar Hoon Main',
        artist: 'Arijit Singh',
        sourceInfo: 'Sonu Ke Titu Ki Sweety',
        industry: 'Bollywood',
        tag: 'Squad',
        query: 'Tera Yaar Hoon Main Arijit Singh',
      },
      {
        id: 'nos-2',
        title: 'Give Me Some Sunshine',
        artist: 'Suraj Jagan & Sharman Joshi',
        sourceInfo: '3 Idiots • Engineering Classic',
        industry: 'Bollywood',
        tag: 'B.Tech GOAT',
        query: 'Give Me Some Sunshine 3 Idiots',
      },
      {
        id: 'nos-3',
        title: 'Behti Hawa Sa Tha Woh',
        artist: 'Shaan & Shantanu Moitra',
        sourceInfo: '3 Idiots',
        industry: 'Bollywood',
        query: 'Behti Hawa Sa Tha Woh 3 Idiots',
      },
      {
        id: 'nos-4',
        title: 'Sooraj Dooba Hain',
        artist: 'Arijit Singh & Aditi Singh Sharma',
        sourceInfo: 'Roy',
        industry: 'Bollywood',
        query: 'Sooraj Dooba Hain Arijit Singh',
      },
      {
        id: 'nos-5',
        title: 'Yaaron',
        artist: 'KK',
        sourceInfo: 'Pal • Ultimate Friendship Anthem',
        industry: 'Hindi Singles',
        tag: 'Legend',
        query: 'Yaaron Dosti Badi Hi Haseen Hai KK',
      },
      {
        id: 'nos-6',
        title: 'Pal',
        artist: 'KK',
        sourceInfo: 'College Farewell & Memories',
        industry: 'Hindi Singles',
        query: 'Hum Rahen Ya Na Rahen Kal KK',
      },
      {
        id: 'nos-7',
        title: 'Purani Jeans',
        artist: 'Ali Haider',
        sourceInfo: 'Classic Hostel Nostalgia',
        industry: 'Hindi Singles',
        query: 'Purani Jeans Ali Haider',
      },
      {
        id: 'nos-8',
        title: 'Counting Stars',
        artist: 'OneRepublic',
        sourceInfo: 'Native',
        industry: 'English Famous',
        query: 'Counting Stars OneRepublic',
      },
      {
        id: 'nos-9',
        title: 'See You Again',
        artist: 'Wiz Khalifa ft. Charlie Puth',
        sourceInfo: 'Furious 7 Tribute',
        industry: 'English Famous',
        query: 'See You Again Wiz Khalifa Charlie Puth',
      },
      {
        id: 'nos-10',
        title: 'A Sky Full of Stars',
        artist: 'Coldplay',
        sourceInfo: 'Ghost Stories',
        industry: 'English Famous',
        query: 'A Sky Full of Stars Coldplay',
      },
    ],
  },
];

function getSpotifySearchUrl(query: string): string {
  return `https://open.spotify.com/search/${encodeURIComponent(query)}`;
}

function getYouTubeSearchUrl(query: string): string {
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;
}

// Fixed opening 10 smooth, hooky & soothing tracks across genres (#1 strictly Love genre),
// followed automatically by shuffled tracks across all playlists from track #11 onward.
export const FIXED_SMOOTH_HOOKY_10_IDS: string[] = [
  'rom-1',       // #1 Love Genre — Ishq Di Bajiyaan (Diljit Dosanjh)
  'rom-dilruba', // #2 Trending Viral Romantic — Dilruba Dilnasheen (Rito Riba)
  'rom-8',       // #3 Smooth Indie — Husn (Anuv Jain)
  'foc-1',       // #4 Soulful Focus — Kun Faya Kun (A.R. Rahman)
  'rom-11',      // #5 Dreamy Retro Love — Until I Found You (Stephen Sanchez)
  'rom-2',       // #6 Evergreen Smooth — Tum Se Hi (Mohit Chauhan)
  'cal-1',       // #7 Calm Sukoon — Khaabon Ke Parinday (ZNMD)
  'sad-5',       // #8 Soft Acoustic — Jo Tum Mere Ho (Anuv Jain)
  'cal-8',       // #9 Soothing Classic — Yellow (Coldplay)
  'rom-14',      // #10 Ethereal Piano — Golden Hour (JVKE)
];

export function shuffleTracks<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Builds the website queue:
 * - Slots 1..10: FIXED curated smooth, hooky & soothing songs (#1 always Love genre).
 * - Slots 11+: auto-shuffled from every remaining song across all 8 playlists.
 */
export function buildAnthemShuffleQueue(): Array<PlaylistSong & { moodName?: string; moodIcon?: string }> {
  const allTracks = STUDENT_MOOD_PLAYLISTS.flatMap((mood) =>
    mood.songs.map((s) => ({ ...s, moodName: mood.name, moodIcon: mood.icon }))
  );

  const byId = new Map(allTracks.map((t) => [t.id, t]));
  const fixedFirst10 = FIXED_SMOOTH_HOOKY_10_IDS
    .map((id) => byId.get(id))
    .filter((t): t is NonNullable<typeof t> => Boolean(t));

  const fixedIds = new Set(fixedFirst10.map((s) => s.id));
  const remainingShuffled = shuffleTracks(allTracks.filter((s) => !fixedIds.has(s.id)));

  return [...fixedFirst10, ...remainingShuffled];
}

export type ChatSongCommandResult =
  | {
      status: 'play';
      mode: 'random' | 'specific' | 'genre';
      song: PlaylistSong & { moodName?: string; moodIcon?: string };
      queue: Array<PlaylistSong & { moodName?: string; moodIcon?: string }>;
      mood: MoodPlaylist;
    }
  | {
      status: 'not_found';
      requestedText: string;
      requestedTitle?: string;
      requestedArtist?: string;
      relatedMood: MoodPlaylist;
      suggestedSongs: Array<PlaylistSong & { moodName?: string; moodIcon?: string }>;
    };

const EXPLICIT_OR_BHOJPURI_RX =
  /\b(bhojpuri|explicit|18\+|adult|vulgar|uncensored|item\s*song|pawan\s*singh|khesari|nirahua|ritesh\s*pandey|pramod\s*premi|antara\s*singh|shilpi\s*raj|akshara\s*singh|lollipop\s*lagelu|honey\s*singh\s*vol)\b/i;

function isCleanRandomTrack(song: PlaylistSong): boolean {
  const hay = `${song.title} ${song.artist} ${song.sourceInfo} ${song.industry} ${song.query}`;
  return !EXPLICIT_OR_BHOJPURI_RX.test(hay);
}

function expandCommonSongAlias(titleText: string, artistText: string): string {
  const t = titleText.toLowerCase().trim();
  const a = artistText.toLowerCase().trim();
  if ((t === 'lollipop' || t === 'lollypop') && (!a || a.includes('pawan'))) {
    return 'Lollipop Lagelu';
  }
  return titleText;
}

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
];

export function resolveChatSongCommand(rawQuery: string): ChatSongCommandResult | null {
  const trimmed = rawQuery.trim();
  if (!trimmed) return null;

  // Guard against academic / non-music queries that happen to use words like "play" or "play store"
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

  // Strip command verbs first so we can cleanly detect "<Artist> ka <Song>" or "<Song> by <Artist>"
  const leadVerbRx =
    /^(?:pls|please|plz|bro|bhai|hey|hi|yar|yaar|ika|ok|acha|achha|sun|zara|jara|ek|koi|bhi|mast|good|best|nice)?[\s,]*(?:play|chalao|chala\s*do|bajao|baja\s*do|sunao|suna\s*do|lagao|laga\s*do|start|put\s+on)\s+/i;
  const tailMusicRx = /\s+\b(?:song|songs|gaana|gana|music|track|tracks|anthem|tune|wala|waala|wali|waali|karo|kardo|krdo|kr|do|de|plz|please)\b/gi;
  const phraseNoVerb = trimmed.replace(leadVerbRx, '').replace(tailMusicRx, ' ').replace(/\s+/g, ' ').trim();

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

  // Strip command & filler words to isolate song / artist / genre query
  const fillerRx =
    /\b(please|pls|plz|bro|bhai|hey|hi|yaar|yar|ika|ek|koi|bhi|acha|achha|mast|good|best|nice|the|a|an|my|of|this|that|song|songs|gaana|gana|music|track|tracks|anthem|tune|play|chalao|chala|bajao|baja|sunao|suna|lagao|laga|karo|kardo|krdo|kr|kar|do|de|ka|ke|ki|by|from|singer|artist|wala|waala|wali|waali|waley|in|on|chat|portal|site)\b/gi;
  const targetNorm = normalizeMusicText(trimmed.replace(fillerRx, ' '));

  const allEntries = STUDENT_MOOD_PLAYLISTS.flatMap((mood) =>
    mood.songs.map((s) => ({
      mood,
      song: { ...s, moodName: mood.name, moodIcon: mood.icon },
      titleNorm: normalizeMusicText(s.title),
      artistNorm: normalizeMusicText(s.artist),
      hayNorm: normalizeMusicText(`${s.title} ${s.artist} ${s.sourceInfo} ${s.query}`),
    }))
  );
  const cleanRandomEntries = allEntries.filter((e) => isCleanRandomTrack(e.song));

  // 1. Generic "play a song" / "random song bajao" -> play clean non-Bhojpuri non-explicit song
  if (!targetNorm || /^(any|random|kuch|kuchh|anything|some|mix|vibe|shuffle)+$/.test(targetNorm)) {
    const pool = cleanRandomEntries.length > 0 ? cleanRandomEntries : allEntries;
    const picked = pool[Math.floor(Math.random() * pool.length)];
    const queue = [picked.song, ...shuffleTracks(picked.mood.songs.filter((x) => x.id !== picked.song.id && isCleanRandomTrack(x))).map((s) => ({ ...s, moodName: picked.mood.name, moodIcon: picked.mood.icon }))];
    return { status: 'play', mode: 'random', song: picked.song, queue, mood: picked.mood };
  }

  // 2. Score specific song/artist matches FIRST (e.g. "play Ishq", "play Paro Aditya Rikhari", "play Arijit Singh")
  const queryTokens = targetNorm.split(' ').filter((w) => w.length >= 2);
  let bestSongEntry: (typeof allEntries)[number] | null = null;
  let bestSongScore = 0;

  for (const entry of allEntries) {
    let score = 0;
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
      } else if (matchedTitleTokens.length >= 2 && matchedTitleTokens.length / queryTokens.length >= 0.6) {
        score = 68;
      } else if (
        matchedArtistTokens.length > 0 &&
        matchedTitleTokens.length === 0 &&
        queryTokens.every((qt) => matchedArtistTokens.includes(qt))
      ) {
        // Pure artist request like "Play Arijit Singh" or "Play Aditya Rikhari"
        score = 60 + Math.random() * 4;
      }
    }

    if (score > bestSongScore) {
      bestSongScore = score;
      bestSongEntry = entry;
    }
  }

  if (bestSongEntry && bestSongScore >= 60) {
    const queue = [
      bestSongEntry.song,
      ...bestSongEntry.mood.songs
        .filter((x) => x.id !== bestSongEntry!.song.id)
        .map((s) => ({ ...s, moodName: bestSongEntry!.mood.name, moodIcon: bestSongEntry!.mood.icon })),
    ];
    return { status: 'play', mode: 'specific', song: bestSongEntry.song, queue, mood: bestSongEntry.mood };
  }

  // 3. Genre / Mood / Industry request (only when user isn't asking for an unknown specific song title)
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
    const cleanMoodSongs = targetMood.songs.filter(isCleanRandomTrack);
    const moodPool = cleanMoodSongs.length > 0 ? cleanMoodSongs : targetMood.songs;
    const pickedRaw = moodPool[Math.floor(Math.random() * moodPool.length)];
    const picked = { ...pickedRaw, moodName: targetMood.name, moodIcon: targetMood.icon };
    const queue = [picked, ...shuffleTracks(moodPool.filter((x) => x.id !== picked.id)).map((s) => ({ ...s, moodName: targetMood.name, moodIcon: targetMood.icon }))];
    return { status: 'play', mode: 'genre', song: picked, queue, mood: targetMood };
  }

  if (isBareGenreRequest && industryMatch) {
    const indEntries = cleanRandomEntries.filter((e) => e.song.industry === industryMatch);
    const picked = indEntries[Math.floor(Math.random() * indEntries.length)] || cleanRandomEntries[0] || allEntries[0];
    const queue = [picked.song, ...shuffleTracks(indEntries.filter((e) => e.song.id !== picked.song.id).map((e) => e.song))];
    return { status: 'play', mode: 'genre', song: picked.song, queue, mood: picked.mood };
  }

  // 4. Specific song NOT found in playlists -> find closest related genre & return available suggestions!
  let relatedMood: MoodPlaylist | undefined = matchedMoodRule
    ? STUDENT_MOOD_PLAYLISTS.find((m) => m.id === matchedMoodRule.moodId)
    : undefined;

  if (!relatedMood) {
    // Try partial artist hint (e.g. "Play Tere Bina by Arijit Singh" -> match Arijit Singh's mood)
    const artistHintEntry = allEntries.find((entry) =>
      queryTokens.some((qt) => qt.length >= 4 && entry.artistNorm.split(' ').some((at) => at === qt || at.includes(qt)))
    );
    if (artistHintEntry) {
      relatedMood = artistHintEntry.mood;
    } else if (/\b(eminem|kanye|drake|weeknd|rap|hip\s*hop|phonk|workout|rock|imagine|coldplay|billie)\b/i.test(targetNorm)) {
      relatedMood = STUDENT_MOOD_PLAYLISTS.find((m) => m.id === 'beast');
    } else if (/\b(badshah|honey|diljit|ap\s*dhillon|karan\s*aujla|punjabi|despacito|pop|dua|ed\s*sheeran|pawan|khesari|bhojpuri|lollipop)\b/i.test(targetNorm)) {
      relatedMood = STUDENT_MOOD_PLAYLISTS.find((m) => m.id === 'party');
    } else if (/\b(darshan|jubin|kk|mohit|sonu|shreya|tulsi|pritam|vishal|anuv|aditya|atiff?|atif)\b/i.test(targetNorm)) {
      relatedMood = STUDENT_MOOD_PLAYLISTS.find((m) => m.id === 'romantic');
    } else if (/\b(broken|sad|alon|hurt|cry|pain|bewafa|judai|tadap|dil\s*toota)\b/i.test(targetNorm)) {
      relatedMood = STUDENT_MOOD_PLAYLISTS.find((m) => m.id === 'heartbreak');
    } else {
      relatedMood = STUDENT_MOOD_PLAYLISTS.find((m) => m.id === 'romantic') || STUDENT_MOOD_PLAYLISTS[0];
    }
  }

  const finalMood = relatedMood || STUDENT_MOOD_PLAYLISTS[0];
  const cleanSuggested = finalMood.songs.filter(isCleanRandomTrack);
  const suggestedSongs = (cleanSuggested.length > 0 ? cleanSuggested : finalMood.songs).slice(0, 5).map((s) => ({
    ...s,
    moodName: finalMood.name,
    moodIcon: finalMood.icon,
  }));

  const cleanRequestedText = targetNorm.replace(/\b\w/g, (c) => c.toUpperCase());
  const cleanParsedArtist = normalizeMusicText(parsedArtist).replace(/\b\w/g, (c) => c.toUpperCase());
  const cleanParsedTitleRaw = normalizeMusicText(parsedTitle).replace(/\b\w/g, (c) => c.toUpperCase());
  const resolvedTitle = expandCommonSongAlias(cleanParsedTitleRaw || cleanRequestedText, cleanParsedArtist);

  return {
    status: 'not_found',
    requestedText: cleanRequestedText,
    requestedTitle: resolvedTitle,
    requestedArtist: cleanParsedArtist || undefined,
    relatedMood: finalMood,
    suggestedSongs,
  };
}

function formatClockTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const s = Math.floor(sec);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

interface LiveSearchResultItem {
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

export default function StudentMoodPlaylists({
  userName,
  onBackToOverview,
  playingTrack,
  isTrackPlaying,
  isTrackLoading,
  trackError,
  trackCurrentTime = 0,
  trackDuration = 220,
  trackVolume = 0.85,
  playPeakMode = false,
  loopMode = 'all',
  onCycleLoopMode,
  onTogglePeakMode,
  onJumpToPeak,
  onPlaySongOnSite,
  onToggleTrackPlayPause,
  onNextTrack,
  onPrevTrack,
  onSeekTrack,
  onVolumeChange,
  userPlaylist,
  onRenameUserPlaylist,
  onToggleUserPlaylistSong,
  onMoveUserPlaylistSong,
  onClearUserPlaylist,
  upNextQueue = [],
  playingQueue = [],
  onEnqueueSong,
  onRemoveQueuedSong,
  onMoveQueuedSong,
  onClearUpNextQueue,
  onPlayQueuedItemNow,
  musicActionToast,
  attachmentsSlot,
}: {
  userName?: string;
  onBackToOverview?: () => void;
  playingTrack?: PlayingTrackInfo | null;
  isTrackPlaying?: boolean;
  isTrackLoading?: boolean;
  trackError?: string;
  trackCurrentTime?: number;
  trackDuration?: number;
  trackVolume?: number;
  playPeakMode?: boolean;
  loopMode?: LoopMode;
  onCycleLoopMode?: () => void;
  onTogglePeakMode?: () => void;
  onJumpToPeak?: () => void;
  onPlaySongOnSite?: (song: QueueSong, queue?: QueueSong[]) => void;
  onToggleTrackPlayPause?: () => void;
  onNextTrack?: () => void;
  onPrevTrack?: () => void;
  onSeekTrack?: (sec: number) => void;
  onVolumeChange?: (vol: number) => void;
  userPlaylist?: UserPersonalPlaylist;
  onRenameUserPlaylist?: (name: string) => void;
  onToggleUserPlaylistSong?: (song: QueueSong) => void;
  onMoveUserPlaylistSong?: (index: number, dir: 'up' | 'down') => void;
  onClearUserPlaylist?: () => void;
  upNextQueue?: QueueSong[];
  playingQueue?: QueueSong[];
  onEnqueueSong?: (song: QueueSong, position?: 'next' | 'last') => void;
  onRemoveQueuedSong?: (index: number) => void;
  onMoveQueuedSong?: (index: number, dir: 'up' | 'down') => void;
  onClearUpNextQueue?: () => void;
  onPlayQueuedItemNow?: (index: number) => void;
  musicActionToast?: string;
  attachmentsSlot?: React.ReactNode;
}) {
  const [selectedTab, setSelectedTab] = useState<'my_playlist' | MoodId>('romantic');
  const [industryFilter, setIndustryFilter] = useState<'ALL' | SongIndustry>('ALL');
  const [defaultPlayer, setDefaultPlayer] = useState<'spotify' | 'youtube'>('spotify');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [searchAcrossAll, setSearchAcrossAll] = useState<boolean>(false);
  const [pickedSongId, setPickedSongId] = useState<string>('rom-1');
  const [showQueuePanel, setShowQueuePanel] = useState<boolean>(false);
  const [isRenamingPlaylist, setIsRenamingPlaylist] = useState<boolean>(false);
  const [renameDraft, setRenameDraft] = useState<string>(userPlaylist?.name || 'My Hook Playlist');
  const [liveWebQuery, setLiveWebQuery] = useState<string>('');
  const [liveWebResults, setLiveWebResults] = useState<QueueSong[]>([]);
  const [isSearchingWeb, setIsSearchingWeb] = useState<boolean>(false);
  const [liveWebError, setLiveWebError] = useState<string>('');

  const personalSongs = userPlaylist?.songs || [];
  const savedIdsSet = useMemo(() => new Set(personalSongs.map((s) => s.id)), [personalSongs]);

  const activeMood = useMemo(
    () =>
      selectedTab === 'my_playlist'
        ? STUDENT_MOOD_PLAYLISTS[0]
        : STUDENT_MOOD_PLAYLISTS.find((m) => m.id === selectedTab) || STUDENT_MOOD_PLAYLISTS[0],
    [selectedTab]
  );

  const displayedSongs = useMemo<QueueSong[]>(() => {
    const q = searchTerm.trim().toLowerCase();
    if (selectedTab === 'my_playlist') {
      return personalSongs.filter((song) => {
        if (!q) return true;
        return (
          song.title.toLowerCase().includes(q) ||
          song.artist.toLowerCase().includes(q) ||
          song.sourceInfo.toLowerCase().includes(q)
        );
      });
    }

    const pool: QueueSong[] =
      q && searchAcrossAll
        ? STUDENT_MOOD_PLAYLISTS.flatMap((mood) =>
            mood.songs.map((s) => ({ ...s, moodName: mood.name, moodIcon: mood.icon }))
          )
        : activeMood.songs.map((s) => ({ ...s, moodName: activeMood.name, moodIcon: activeMood.icon }));

    return pool.filter((song) => {
      if (industryFilter !== 'ALL' && song.industry !== industryFilter) return false;
      if (!q) return true;
      return (
        song.title.toLowerCase().includes(q) ||
        song.artist.toLowerCase().includes(q) ||
        song.sourceInfo.toLowerCase().includes(q) ||
        song.industry.toLowerCase().includes(q) ||
        (song.moodName || '').toLowerCase().includes(q)
      );
    });
  }, [selectedTab, personalSongs, activeMood, industryFilter, searchTerm, searchAcrossAll]);

  const runLiveWebSearch = async (queryOverride?: string) => {
    const clean = (queryOverride ?? liveWebQuery).trim();
    if (!clean) return;
    setIsSearchingWeb(true);
    setLiveWebError('');
    try {
      const res = await fetch(`/api/song-preview?mode=search&q=${encodeURIComponent(clean)}`);
      const data = (await res.json()) as { ok?: boolean; results?: LiveSearchResultItem[] };
      if (!res.ok || !Array.isArray(data.results) || data.results.length === 0) {
        setLiveWebResults([]);
        setLiveWebError(`No playable web stream matched "${clean}" — try exact song + artist name!`);
        return;
      }
      const mapped: QueueSong[] = data.results.map((r, i) => ({
        id: `web-${clean.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 18)}-${i}-${(r.trackName || '').toLowerCase().replace(/[^a-z0-9]+/g, '').slice(0, 10)}`,
        title: r.trackName || clean,
        artist: r.artistName || 'Web Stream',
        sourceInfo: r.collectionName || 'Live Search • Zero Ads',
        industry: 'Hindi Singles',
        tag: '🌐 LIVE',
        query: `${r.trackName} ${r.artistName}`.trim(),
        artworkUrl: r.artworkUrl,
        moodName: 'Web Search',
        moodIcon: '🌐',
      }));
      setLiveWebResults(mapped);
    } catch {
      setLiveWebResults([]);
      setLiveWebError('Network error while searching live songs.');
    } finally {
      setIsSearchingWeb(false);
    }
  };

  const openTrack = (song: PlaylistSong, platform: 'spotify' | 'youtube') => {
    setPickedSongId(song.id);
    const targetUrl =
      platform === 'spotify' ? getSpotifySearchUrl(song.query) : getYouTubeSearchUrl(song.query);
    window.open(targetUrl, '_blank', 'noopener,noreferrer');
  };

  const triggerPlayOnSite = (song: QueueSong, customQueue?: QueueSong[]) => {
    setPickedSongId(song.id);
    if (playingTrack?.song.id === song.id && onToggleTrackPlayPause) {
      onToggleTrackPlayPause();
      return;
    }
    if (onPlaySongOnSite) {
      onPlaySongOnSite(song, customQueue || displayedSongs);
    } else {
      openTrack(song, defaultPlayer);
    }
  };

  const handleSurprisePick = () => {
    const sourceList = displayedSongs.length > 0 ? displayedSongs : personalSongs;
    if (sourceList.length === 0) return;
    const shuffledQueue = shuffleTracks(sourceList);
    if (onPlaySongOnSite) {
      setPickedSongId(shuffledQueue[0].id);
      onPlaySongOnSite(shuffledQueue[0], shuffledQueue);
    } else {
      triggerPlayOnSite(shuffledQueue[0]);
    }
  };

  const remainingPlaylistQueue = useMemo(() => {
    if (!playingTrack || playingQueue.length === 0) return playingQueue.slice(0, 8);
    const idx = playingQueue.findIndex((s) => s.id === playingTrack.song.id);
    if (idx < 0) return playingQueue.slice(0, 8);
    return playingQueue.slice(idx + 1, idx + 9);
  }, [playingTrack, playingQueue]);

  const industryCounts = useMemo(() => {
    const counts: Record<'ALL' | SongIndustry, number> = {
      ALL: activeMood.songs.length,
      Bollywood: 0,
      'Hindi Singles': 0,
      'English Famous': 0,
    };
    activeMood.songs.forEach((s) => {
      counts[s.industry] += 1;
    });
    return counts;
  }, [activeMood]);

  const loopLabel =
    loopMode === 'one' ? '🔂 Loop 1' : loopMode === 'all' ? '🔁 Loop All' : '➡️ Loop Off';

  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-8 flex justify-center w-full">
      <div className="w-full max-w-5xl laptop-campus-content-back space-y-5 animate-in fade-in zoom-in-95 duration-200 pb-12">
        {/* TOP NAVIGATION HEADER */}
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-3">
            {onBackToOverview && (
              <button
                type="button"
                onClick={onBackToOverview}
                className="glossy-tile px-3 py-1.5 rounded-xl border text-xs font-medium text-slate-200 hover:text-white cursor-pointer transition whitespace-nowrap flex-shrink-0"
              >
                ← Hub
              </button>
            )}
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-lg sm:text-xl font-bold text-white tracking-tight">
                  {userName ? `${userName.split(' ')[0]}'s Free Music Studio` : 'ikA Zero-Ad Music Studio'}
                </h2>
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-200 border border-emerald-400/40">
                  ZERO ADS • BEAT SPOTIFY FREE
                </span>
              </div>
              <p className="text-xs text-slate-300">
                Build your personal 1/1 Playlist, Unlimited Skips, 🔁 Loop 1/All, 📋 Priority Queue &amp; Chorus Drops
              </p>
            </div>
          </div>

          {/* DEFAULT ONE-CLICK EXTERNAL SWITCHER */}
          <div className="inline-flex items-center p-1 rounded-xl bg-black/55 border border-white/15">
            <button
              type="button"
              onClick={() => setDefaultPlayer('spotify')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer flex items-center gap-1.5 ${
                defaultPlayer === 'spotify'
                  ? 'bg-emerald-500 text-black'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <span>🟢</span> Spotify
            </button>
            <button
              type="button"
              onClick={() => setDefaultPlayer('youtube')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer flex items-center gap-1.5 ${
                defaultPlayer === 'youtube'
                  ? 'bg-red-600 text-white'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <span>▶️</span> YouTube
            </button>
          </div>
        </div>

        {/* INLINE ACTION FEEDBACK TOAST */}
        {musicActionToast && (
          <div
            data-testid="music-action-toast"
            className="px-3.5 py-2 rounded-xl bg-emerald-950/90 border border-emerald-400/50 text-xs font-semibold text-emerald-100 flex items-center justify-between animate-in fade-in duration-150"
          >
            <span>{musicActionToast}</span>
          </div>
        )}

        {/* LIVE ON-WEBSITE MUSIC PLAYER DECK (LOOP + QUEUE + PEAK DROP ALWAYS VISIBLE ABOVE FOLD) */}
        <div className="glossy-accent-sheen p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-[#130b1c]/92 via-[#0d101d]/92 to-[#0d141c]/92 border border-white/18 space-y-3">
          {playingTrack || isTrackLoading ? (
            <>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-12 h-12 rounded-xl flex-shrink-0 border border-white/25 bg-gradient-to-br from-rose-600/70 to-indigo-700/70 bg-cover bg-center flex items-center justify-center shadow-lg ${
                      isTrackPlaying ? 'ring-2 ring-rose-400/50' : ''
                    }`}
                    style={playingTrack?.artworkUrl ? { backgroundImage: `url(${playingTrack.artworkUrl})` } : undefined}
                  >
                    {!playingTrack?.artworkUrl && <span className="text-xl">🎧</span>}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      {isTrackPlaying && (
                        <span className="inline-flex items-end gap-0.5 h-3" aria-hidden="true">
                          <span className="w-0.5 h-full bg-emerald-400 rounded-full eq-bar-1" />
                          <span className="w-0.5 h-full bg-emerald-400 rounded-full eq-bar-2" />
                          <span className="w-0.5 h-full bg-emerald-400 rounded-full eq-bar-3" />
                        </span>
                      )}
                      <h4 className="text-sm font-bold text-white truncate">
                        {isTrackLoading && !playingTrack
                          ? 'Loading track stream...'
                          : playingTrack?.song.title || playingTrack?.trackName}
                      </h4>
                      <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-400/35 uppercase flex-shrink-0">
                        {isTrackLoading ? 'Buffering' : isTrackPlaying ? 'Playing Live' : 'Paused'}
                      </span>
                      {playingTrack && (playingTrack.durationSec || trackDuration) > 45 && (
                        <button
                          type="button"
                          onClick={() => onTogglePeakMode?.()}
                          className={`text-[9px] font-mono px-1.5 py-0.5 rounded border uppercase flex-shrink-0 cursor-pointer transition ${
                            playPeakMode
                              ? 'bg-rose-500/25 text-rose-200 border-rose-400/45 hover:bg-rose-500/35'
                              : 'bg-sky-500/20 text-sky-200 border-sky-400/35 hover:bg-sky-500/30'
                          }`}
                          title="Switch between Full Song (default) and 2:11 Chorus Drop showcase"
                        >
                          {playPeakMode ? '🔥 Peak 2:11' : '🎵 Full Song'}
                        </button>
                      )}
                    </div>
                    <p className="text-xs text-slate-300 truncate">
                      {playingTrack?.song.artist || playingTrack?.artistName}
                      {playingTrack?.collectionName ? ` • ${playingTrack.collectionName}` : ''}
                      {playPeakMode && (playingTrack?.peakStartSec || 0) > 0
                        ? ` • Chorus Drop @ ${formatClockTime(playingTrack?.peakStartSec || 0)}`
                        : ''}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 flex-wrap">
                  <button
                    type="button"
                    onClick={() => onPrevTrack?.()}
                    className="w-8 h-8 rounded-xl bg-white/[0.08] hover:bg-white/[0.18] border border-white/15 text-white text-xs flex items-center justify-center cursor-pointer transition active:scale-95"
                    title="Previous track"
                  >
                    ⏮
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleTrackPlayPause?.()}
                    disabled={isTrackLoading}
                    className="px-4 h-8 rounded-xl bg-gradient-to-r from-rose-500 to-amber-500 hover:from-rose-400 hover:to-amber-400 text-black font-extrabold text-xs flex items-center gap-1.5 cursor-pointer transition shadow-md active:scale-95"
                  >
                    <span>{isTrackLoading ? '⏳' : isTrackPlaying ? '⏸' : '▶'}</span>
                    <span>{isTrackLoading ? 'Loading' : isTrackPlaying ? 'Pause' : 'Play'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onNextTrack?.()}
                    className="w-8 h-8 rounded-xl bg-white/[0.08] hover:bg-white/[0.18] border border-white/15 text-white text-xs flex items-center justify-center cursor-pointer transition active:scale-95"
                    title="Next track (unlimited skips!)"
                  >
                    ⏭
                  </button>
                  <button
                    type="button"
                    data-testid="music-loop-btn"
                    onClick={() => onCycleLoopMode?.()}
                    className={`px-2.5 h-8 rounded-xl border text-[11px] font-bold transition cursor-pointer flex items-center gap-1 ${
                      loopMode === 'one'
                        ? 'bg-purple-500/30 border-purple-400/60 text-purple-100 shadow-[0_0_12px_rgba(168,85,247,0.4)]'
                        : loopMode === 'all'
                        ? 'bg-emerald-500/20 border-emerald-400/45 text-emerald-200'
                        : 'bg-white/[0.07] border-white/15 text-slate-300'
                    }`}
                    title="Cycle Loop: Loop All -> Loop 1 Song -> Loop Off"
                  >
                    <span>{loopLabel}</span>
                  </button>
                  <button
                    type="button"
                    data-testid="music-queue-toggle"
                    onClick={() => setShowQueuePanel((p) => !p)}
                    aria-expanded={showQueuePanel}
                    className={`px-2.5 h-8 rounded-xl border text-[11px] font-bold transition cursor-pointer flex items-center gap-1 ${
                      showQueuePanel || upNextQueue.length > 0
                        ? 'bg-sky-500/25 border-sky-400/55 text-sky-100'
                        : 'bg-white/[0.07] border-white/15 text-slate-200 hover:bg-white/[0.14]'
                    }`}
                    title="Open Up-Next Queue"
                  >
                    <span>📋 Queue ({upNextQueue.length})</span>
                  </button>
                  {playingTrack && (
                    <button
                      type="button"
                      onClick={() => onToggleUserPlaylistSong?.(playingTrack.song)}
                      className={`px-2.5 h-8 rounded-xl border text-[11px] font-bold transition cursor-pointer ${
                        savedIdsSet.has(playingTrack.song.id)
                          ? 'bg-pink-500/30 border-pink-400/60 text-pink-100'
                          : 'bg-white/[0.07] hover:bg-pink-500/20 border-white/15 text-slate-200'
                      }`}
                      title="Save or remove from your 1/1 personal playlist"
                    >
                      {savedIdsSet.has(playingTrack.song.id) ? '💖 Saved' : '+ My List'}
                    </button>
                  )}
                  {playingTrack && (playingTrack.peakStartSec || 0) > 0 && (
                    <button
                      type="button"
                      onClick={() => onJumpToPeak?.()}
                      className="px-2.5 h-8 rounded-xl bg-amber-500/20 hover:bg-amber-500 text-amber-200 hover:text-black border border-amber-400/35 text-[11px] font-bold transition cursor-pointer"
                      title="Jump straight to peak chorus part"
                    >
                      🔥 Peak
                    </button>
                  )}
                </div>
              </div>

              {(() => {
                const isPeakActive = Boolean(
                  playPeakMode &&
                  playingTrack &&
                  (playingTrack.durationSec || trackDuration) > 45
                );
                const startSec = isPeakActive ? playingTrack?.peakStartSec || 0 : 0;
                const clipLen = isPeakActive
                  ? playingTrack?.clipDurationSec || 131
                  : Math.max(1, Math.floor(trackDuration || playingTrack?.durationSec || 180));
                const elapsedDisplay = isPeakActive
                  ? Math.max(0, Math.min(clipLen, trackCurrentTime - startSec))
                  : Math.min(clipLen, trackCurrentTime);

                return (
                  <div className="flex items-center gap-3 text-[10px] font-mono text-slate-300">
                    <span className="w-8 text-right">{formatClockTime(elapsedDisplay)}</span>
                    <input
                      type="range"
                      min={0}
                      max={Math.max(1, Math.floor(clipLen))}
                      step={0.25}
                      value={Math.min(clipLen, elapsedDisplay)}
                      onChange={(e) => onSeekTrack?.(startSec + parseFloat(e.target.value))}
                      aria-label="Seek song position"
                      className="flex-1 accent-rose-400 cursor-pointer h-1.5"
                    />
                    <span className="w-9">{formatClockTime(clipLen)}</span>
                    <div className="hidden sm:flex items-center gap-1.5 pl-2 border-l border-white/10">
                      <span>🔊</span>
                      <input
                        type="range"
                        min={0}
                        max={1}
                        step={0.05}
                        value={trackVolume}
                        onChange={(e) => onVolumeChange?.(parseFloat(e.target.value))}
                        aria-label="Song volume"
                        className="w-16 accent-emerald-400 cursor-pointer h-1"
                      />
                    </div>
                  </div>
                );
              })()}

              {trackError && (
                <p className="text-[11px] text-amber-300">{trackError}</p>
              )}
            </>
          ) : (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-rose-500/20 border border-rose-400/40 flex items-center justify-center text-lg">
                  🎵
                </div>
                <div>
                  <h4 className="text-xs sm:text-sm font-bold text-white">Full-Song Player Ready (Zero Ads • Unlimited Skips)</h4>
                  <p className="text-[11px] text-slate-300">
                    Build your own 1/1 Playlist, set 🔁 Loop 1 / Loop All, queue songs with <strong className="text-white">+ Queue</strong>, or play{' '}
                    <span className="text-rose-300 font-semibold">Ishq Di Bajiyaan</span>!
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  data-testid="music-loop-btn"
                  onClick={() => onCycleLoopMode?.()}
                  className="px-2.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-[11px] font-bold text-white cursor-pointer"
                >
                  {loopLabel}
                </button>
                <button
                  type="button"
                  data-testid="music-queue-toggle"
                  onClick={() => setShowQueuePanel((p) => !p)}
                  className="px-2.5 py-2 rounded-xl bg-sky-500/20 hover:bg-sky-500/35 border border-sky-400/40 text-[11px] font-bold text-sky-100 cursor-pointer"
                >
                  📋 Queue ({upNextQueue.length})
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const first =
                      upNextQueue[0] || displayedSongs[0] || personalSongs[0] || STUDENT_MOOD_PLAYLISTS[0].songs[0];
                    if (first) triggerPlayOnSite(first);
                  }}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-rose-500 to-amber-500 hover:from-rose-400 hover:to-amber-400 text-black font-extrabold text-xs cursor-pointer transition shadow-lg whitespace-nowrap flex items-center gap-1.5 active:scale-95"
                >
                  <span>▶</span> Play {upNextQueue[0]?.title || displayedSongs[0]?.title || 'Ishq Di Bajiyaan'}
                </button>
              </div>
            </div>
          )}

          {/* LIVE UP-NEXT QUEUE DRAWER */}
          {showQueuePanel && (
            <div
              data-testid="music-queue-panel"
              className="mt-2 pt-3 border-t border-white/15 space-y-3 animate-in fade-in duration-150"
            >
              <div className="flex items-center justify-between gap-2">
                <div>
                  <div className="text-xs font-bold text-white">
                    📋 Priority Up-Next Queue ({upNextQueue.length})
                  </div>
                  <p className="text-[10px] text-slate-300">
                    Manually queued tracks play next automatically (Loop Mode: {loopLabel})
                  </p>
                </div>
                {upNextQueue.length > 0 && (
                  <button
                    type="button"
                    onClick={() => onClearUpNextQueue?.()}
                    className="px-2.5 py-1 rounded-lg bg-rose-500/20 hover:bg-rose-500/40 border border-rose-400/40 text-[10px] font-bold text-rose-100 cursor-pointer"
                  >
                    Clear Queue
                  </button>
                )}
              </div>

              {upNextQueue.length === 0 ? (
                <div className="rounded-xl bg-black/40 border border-white/10 p-3 text-[11px] text-slate-300">
                  Your priority queue is empty — tap <strong className="text-white">⏭ Next</strong> or{' '}
                  <strong className="text-white">+ Queue</strong> on any track card to build your live queue!
                </div>
              ) : (
                <div className="space-y-1.5 max-h-52 overflow-y-auto pr-1">
                  {upNextQueue.map((qSong, idx) => (
                    <div
                      key={`${qSong.id}-${idx}`}
                      className="rounded-xl bg-black/50 border border-sky-400/25 px-3 py-2 flex items-center justify-between gap-2"
                    >
                      <div className="flex items-center gap-2.5 min-w-0 flex-1">
                        <span className="text-[10px] font-mono text-sky-300 w-4">{idx + 1}.</span>
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-white truncate">{qSong.title}</div>
                          <div className="text-[10px] text-slate-300 truncate">{qSong.artist}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 flex-shrink-0">
                        <button
                          type="button"
                          onClick={() => onPlayQueuedItemNow?.(idx)}
                          className="px-2 py-1 rounded-lg bg-emerald-500/25 hover:bg-emerald-500 text-emerald-100 hover:text-black text-[10px] font-bold cursor-pointer"
                          title="Play now"
                        >
                          ▶
                        </button>
                        <button
                          type="button"
                          onClick={() => onMoveQueuedSong?.(idx, 'up')}
                          disabled={idx === 0}
                          className="w-6 h-6 rounded-lg bg-white/10 disabled:opacity-30 text-[10px] text-white cursor-pointer"
                          title="Move up"
                        >
                          ↑
                        </button>
                        <button
                          type="button"
                          onClick={() => onMoveQueuedSong?.(idx, 'down')}
                          disabled={idx === upNextQueue.length - 1}
                          className="w-6 h-6 rounded-lg bg-white/10 disabled:opacity-30 text-[10px] text-white cursor-pointer"
                          title="Move down"
                        >
                          ↓
                        </button>
                        <button
                          type="button"
                          onClick={() => onRemoveQueuedSong?.(idx)}
                          className="w-6 h-6 rounded-lg bg-rose-500/20 hover:bg-rose-500 text-rose-200 hover:text-white text-[10px] cursor-pointer"
                          title="Remove from queue"
                        >
                          ✕
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {remainingPlaylistQueue.length > 0 && (
                <div className="space-y-1.5 pt-1">
                  <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
                    Playing Next From Active Mix ({remainingPlaylistQueue.length})
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                    {remainingPlaylistQueue.map((mixSong, mIdx) => (
                      <div
                        key={`mix-${mixSong.id}-${mIdx}`}
                        className="rounded-lg bg-white/[0.04] border border-white/10 px-2.5 py-1.5 flex items-center justify-between gap-2 text-[11px]"
                      >
                        <span className="text-slate-200 truncate">{mixSong.title} — {mixSong.artist}</span>
                        <div className="flex items-center gap-1 flex-shrink-0">
                          <button
                            type="button"
                            onClick={() => onEnqueueSong?.(mixSong, 'next')}
                            className="px-1.5 py-0.5 rounded bg-sky-500/20 hover:bg-sky-500 text-sky-200 hover:text-black text-[10px] cursor-pointer"
                          >
                            Next
                          </button>
                          <button
                            type="button"
                            onClick={() => triggerPlayOnSite(mixSong)}
                            className="px-1.5 py-0.5 rounded bg-white/15 hover:bg-white text-white hover:text-black text-[10px] cursor-pointer"
                          >
                            ▶
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* PERSONAL 1/1 PLAYLIST + 8 MOOD SELECTOR GRID */}
        <div className="glossy-panel p-4 rounded-2xl border border-white/12 space-y-2.5">
          {/* FEATURED SIGNATURE HOOK: STRICTLY 1 PERSONAL PLAYLIST PER USER */}
          <div
            role="button"
            tabIndex={0}
            data-testid="my-personal-playlist-tab"
            onClick={() => setSelectedTab('my_playlist')}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') setSelectedTab('my_playlist');
            }}
            className={`w-full rounded-2xl border p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer transition ${
              selectedTab === 'my_playlist'
                ? 'bg-gradient-to-r from-pink-950/75 via-purple-950/65 to-emerald-950/55 border-pink-400/75 ring-1 ring-pink-300/45 shadow-[0_0_24px_rgba(244,114,182,0.28)]'
                : 'bg-gradient-to-r from-[#190a16]/90 via-[#120d21]/90 to-[#0a1518]/90 border-pink-400/35 hover:border-pink-400/65'
            }`}
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-pink-500 to-purple-600 flex items-center justify-center text-lg shadow flex-shrink-0">
                💎
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-sm font-black text-white truncate">
                    {userPlaylist?.name || 'My Hook Playlist'}
                  </span>
                  <span className="text-[9px] font-mono font-bold px-2 py-0.5 rounded-full bg-pink-500/25 text-pink-100 border border-pink-400/45">
                    YOUR 1/1 PLAYLIST • {personalSongs.length} SONGS
                  </span>
                </div>
                <p className="text-[11px] text-slate-300 truncate">
                  Your private zero-ad playlist — add any song from moods or live web search, reorder, queue &amp; loop!
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              {personalSongs.length > 0 && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedTab('my_playlist');
                    triggerPlayOnSite(personalSongs[0], personalSongs);
                  }}
                  className="px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-extrabold cursor-pointer transition"
                >
                  ▶ Play My Mix
                </button>
              )}
              <span className="px-3 py-1.5 rounded-xl bg-white/10 border border-white/20 text-xs font-semibold text-white">
                {selectedTab === 'my_playlist' ? 'Active ✓' : 'Open Builder →'}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {STUDENT_MOOD_PLAYLISTS.map((mood) => {
              const isSelected = mood.id === selectedTab;
              return (
                <button
                  key={mood.id}
                  type="button"
                  onClick={() => {
                    setSelectedTab(mood.id);
                    setSearchAcrossAll(false);
                  }}
                  className={`text-left p-3 rounded-xl border transition cursor-pointer group ${
                    isSelected
                      ? `bg-gradient-to-br ${mood.accentGradient} ${mood.borderAccent} ring-1 ring-white/25`
                      : 'bg-[#090b12]/90 hover:bg-[#121625]/95 border-white/15 hover:border-white/25'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-lg group-hover:scale-105 transition-transform">{mood.icon}</span>
                    <span
                      className={`text-[10px] font-mono px-1.5 py-0.5 rounded-md border font-semibold ${
                        isSelected
                          ? mood.badgeClass
                          : 'bg-white/[0.06] text-slate-300 border-white/10'
                      }`}
                    >
                      {mood.songs.length}
                    </span>
                  </div>
                  <div className="text-xs font-semibold text-white mt-1.5 truncate">{mood.name}</div>
                  <div className="text-[11px] text-slate-400 truncate mt-0.5">{mood.studentScene}</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* ACTIVE PLAYLIST SPOTLIGHT (PERSONAL 1/1 OR SELECTED MOOD) */}
        {selectedTab === 'my_playlist' ? (
          <div
            data-testid="my-playlist-studio"
            className="glossy-accent-sheen p-5 rounded-3xl bg-gradient-to-r from-pink-950/65 via-purple-950/55 to-slate-950/80 border border-pink-400/45 space-y-4"
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="space-y-1 flex-1 min-w-0">
                {isRenamingPlaylist ? (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      onRenameUserPlaylist?.(renameDraft);
                      setIsRenamingPlaylist(false);
                    }}
                    className="flex items-center gap-2 flex-wrap"
                  >
                    <input
                      type="text"
                      value={renameDraft}
                      onChange={(e) => setRenameDraft(e.target.value)}
                      maxLength={42}
                      placeholder="Name your playlist..."
                      className="bg-black/60 border border-pink-400/50 rounded-xl px-3 py-1.5 text-sm font-bold text-white outline-none"
                    />
                    <button
                      type="submit"
                      className="px-3 py-1.5 rounded-xl bg-emerald-500 text-black text-xs font-bold cursor-pointer"
                    >
                      Save Name
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsRenamingPlaylist(false)}
                      className="px-2.5 py-1.5 rounded-xl bg-white/10 text-xs text-white cursor-pointer"
                    >
                      Cancel
                    </button>
                  </form>
                ) : (
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-2xl">💎</span>
                    <h3 className="text-lg sm:text-xl font-black text-white truncate">
                      {userPlaylist?.name || 'My Hook Playlist'}
                    </h3>
                    <button
                      type="button"
                      onClick={() => {
                        setRenameDraft(userPlaylist?.name || 'My Hook Playlist');
                        setIsRenamingPlaylist(true);
                      }}
                      className="px-2 py-0.5 rounded-lg bg-white/10 hover:bg-white/20 text-[11px] font-semibold text-slate-200 cursor-pointer"
                    >
                      ✏️ Rename
                    </button>
                  </div>
                )}
                <p className="text-xs text-slate-200">
                  Your exclusive 1/1 Spotify-Free playlist ({personalSongs.length} tracks saved locally on this device)
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {personalSongs.length > 0 && (
                  <>
                    <button
                      type="button"
                      onClick={() => triggerPlayOnSite(personalSongs[0], personalSongs)}
                      className="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-extrabold cursor-pointer flex items-center gap-1.5 shadow"
                    >
                      <span>▶</span> Play All
                    </button>
                    <button
                      type="button"
                      onClick={handleSurprisePick}
                      className="px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-white text-xs font-extrabold cursor-pointer flex items-center gap-1.5"
                    >
                      <span>🔀</span> Shuffle
                    </button>
                    <button
                      type="button"
                      onClick={() => onClearUserPlaylist?.()}
                      className="px-3 py-2 rounded-xl bg-rose-500/20 hover:bg-rose-500/40 border border-rose-400/40 text-rose-100 text-xs font-bold cursor-pointer"
                    >
                      Clear
                    </button>
                  </>
                )}
              </div>
            </div>

            {/* LIVE WEB SONG SEARCH & ADD TO PLAYLIST / QUEUE */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void runLiveWebSearch();
              }}
              className="flex flex-col sm:flex-row gap-2 pt-2 border-t border-white/15"
            >
              <input
                type="text"
                data-testid="live-web-song-search"
                value={liveWebQuery}
                onChange={(e) => setLiveWebQuery(e.target.value)}
                placeholder="Search ANY song globally (Hindi, Punjabi, DHH, English, Lo-Fi) to add or queue..."
                className="flex-1 bg-black/65 border border-white/20 focus:border-pink-400/65 rounded-xl px-3.5 py-2 text-xs text-white placeholder-gray-400 outline-none"
              />
              <button
                type="submit"
                disabled={isSearchingWeb || !liveWebQuery.trim()}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-pink-500 to-purple-500 hover:opacity-90 disabled:opacity-50 text-white text-xs font-extrabold cursor-pointer whitespace-nowrap"
              >
                {isSearchingWeb ? '⏳ Searching...' : '🌐 Search Any Song'}
              </button>
            </form>

            {liveWebError && <p className="text-xs text-amber-300">{liveWebError}</p>}

            {liveWebResults.length > 0 && (
              <div className="rounded-2xl bg-black/45 border border-pink-400/30 p-3 space-y-2">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-bold text-pink-200">🌐 Live Catalog Results ({liveWebResults.length})</span>
                  <button
                    type="button"
                    onClick={() => setLiveWebResults([])}
                    className="text-slate-300 hover:text-white cursor-pointer"
                  >
                    Hide Results ✕
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {liveWebResults.map((resSong) => {
                    const isSaved = savedIdsSet.has(resSong.id);
                    return (
                      <div
                        key={resSong.id}
                        className="rounded-xl bg-white/[0.05] border border-white/10 p-2.5 flex items-center justify-between gap-2"
                      >
                        <div className="flex items-center gap-2 min-w-0 flex-1">
                          <div
                            className="w-9 h-9 rounded-lg bg-pink-500/20 border border-white/15 bg-cover bg-center flex items-center justify-center flex-shrink-0"
                            style={resSong.artworkUrl ? { backgroundImage: `url(${resSong.artworkUrl})` } : undefined}
                          >
                            {!resSong.artworkUrl && <span className="text-xs">🎵</span>}
                          </div>
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-white truncate">{resSong.title}</div>
                            <div className="text-[10px] text-slate-300 truncate">{resSong.artist}</div>
                          </div>
                        </div>
                        <div className="flex items-center gap-1 flex-shrink-0">
                          <button
                            type="button"
                            onClick={() => triggerPlayOnSite(resSong, [resSong, ...liveWebResults])}
                            className="px-2 py-1 rounded-lg bg-white text-black text-[10px] font-bold cursor-pointer"
                            title="Play full track now"
                          >
                            ▶
                          </button>
                          <button
                            type="button"
                            onClick={() => onEnqueueSong?.(resSong, 'last')}
                            className="px-2 py-1 rounded-lg bg-sky-500/25 hover:bg-sky-500 text-sky-100 hover:text-black text-[10px] font-bold cursor-pointer"
                            title="Add to Queue"
                          >
                            +Q
                          </button>
                          <button
                            type="button"
                            onClick={() => onToggleUserPlaylistSong?.(resSong)}
                            className={`px-2 py-1 rounded-lg text-[10px] font-bold cursor-pointer ${
                              isSaved
                                ? 'bg-pink-500 text-white'
                                : 'bg-pink-500/25 hover:bg-pink-500 text-pink-100 hover:text-white'
                            }`}
                            title="Add or remove from My Playlist"
                          >
                            {isSaved ? '✓' : '+List'}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div
            className={`glossy-accent-sheen p-5 rounded-3xl bg-gradient-to-r ${activeMood.accentGradient} border ${activeMood.borderAccent} space-y-4`}
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-2xl">{activeMood.icon}</span>
                  <h3 className="text-lg sm:text-xl font-black text-white">{activeMood.name}</h3>
                  <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full border font-bold ${activeMood.badgeClass}`}>
                    {activeMood.studentScene}
                  </span>
                </div>
                <p className="text-xs text-gray-200">{activeMood.tagline}</p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleSurprisePick}
                  className="px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-white text-xs font-extrabold transition cursor-pointer shadow-lg flex items-center gap-1.5"
                >
                  <span>🎲</span> Shuffle &amp; Play
                </button>
                <a
                  href={getSpotifySearchUrl(activeMood.mixQuery)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3.5 py-2 rounded-xl bg-emerald-500/25 hover:bg-emerald-500 text-emerald-100 hover:text-black border border-emerald-400/50 text-xs font-extrabold transition flex items-center gap-1.5"
                >
                  <span>🟢</span> Spotify ↗
                </a>
                <a
                  href={getYouTubeSearchUrl(activeMood.mixQuery)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3.5 py-2 rounded-xl bg-red-600/35 hover:bg-red-600 text-white border border-red-400/50 text-xs font-extrabold transition flex items-center gap-1.5"
                >
                  <span>▶️</span> YouTube ↗
                </a>
              </div>
            </div>

            {/* INDUSTRY TABS + SEARCH */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-2 border-t border-white/15">
              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    { id: 'ALL', label: '🌐 All Mix' },
                    { id: 'Bollywood', label: '🎬 Bollywood' },
                    { id: 'Hindi Singles', label: '🎤 Hindi Singles' },
                    { id: 'English Famous', label: '🌍 English Famous' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setIndustryFilter(tab.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer flex items-center gap-1.5 ${
                      industryFilter === tab.id
                        ? 'bg-white text-black border-white shadow-md'
                        : 'bg-black/50 text-gray-200 border-white/15 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span
                      className={`text-[10px] font-mono px-1.5 py-0.2 rounded ${
                        industryFilter === tab.id ? 'bg-black/15 text-black' : 'bg-white/10 text-gray-300'
                      }`}
                    >
                      {industryCounts[tab.id]}
                    </span>
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2 flex-1 md:max-w-md">
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search song, artist or switch to My Playlist..."
                  className="w-full bg-black/65 border border-white/20 focus:border-white/50 rounded-xl px-3.5 py-2 text-xs text-white placeholder-gray-400 outline-none"
                />
                {searchTerm.trim() && (
                  <>
                    <button
                      type="button"
                      onClick={() => setSearchAcrossAll((prev) => !prev)}
                      className={`px-2.5 py-2 rounded-xl border text-[10px] font-bold whitespace-nowrap cursor-pointer transition ${
                        searchAcrossAll
                          ? 'bg-sky-500 text-black border-sky-300'
                          : 'bg-black/60 text-gray-200 border-white/20 hover:bg-white/10'
                      }`}
                      title="Toggle searching across all 8 mood playlists"
                    >
                      {searchAcrossAll ? 'All ✓' : 'All'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedTab('my_playlist');
                        setLiveWebQuery(searchTerm.trim());
                        void runLiveWebSearch(searchTerm.trim());
                      }}
                      className="px-2.5 py-2 rounded-xl bg-pink-500/30 hover:bg-pink-500 text-pink-100 hover:text-white border border-pink-400/50 text-[10px] font-bold whitespace-nowrap cursor-pointer transition"
                      title="Search live web music catalog for any track"
                    >
                      🌐 Web
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        )}

        {/* GLOSSY SONG CARDS GRID */}
        {selectedTab === 'my_playlist' && personalSongs.length === 0 ? (
          <div className="glossy-tile p-6 sm:p-8 rounded-3xl border border-pink-400/30 text-center space-y-4">
            <div className="text-3xl">💎🎵</div>
            <div>
              <p className="text-sm sm:text-base font-bold text-white">
                Build Your 1 Personal Hook Playlist!
              </p>
              <p className="text-xs text-slate-300 mt-1 max-w-lg mx-auto">
                Use the live global search box above to add ANY song in the world, tap{' '}
                <strong className="text-pink-200">+ My List</strong> on any mood card, or start with instant 1-tap favorites:
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2">
              {STUDENT_MOOD_PLAYLISTS[0].songs.slice(0, 6).map((starter) => (
                <button
                  key={starter.id}
                  type="button"
                  onClick={() =>
                    onToggleUserPlaylistSong?.({
                      ...starter,
                      moodName: STUDENT_MOOD_PLAYLISTS[0].name,
                      moodIcon: STUDENT_MOOD_PLAYLISTS[0].icon,
                    })
                  }
                  className="px-3 py-1.5 rounded-full bg-pink-500/20 hover:bg-pink-500/40 border border-pink-400/40 text-xs font-semibold text-pink-100 cursor-pointer transition"
                >
                  + {starter.title}
                </button>
              ))}
            </div>
          </div>
        ) : displayedSongs.length === 0 ? (
          <div className="glossy-tile p-8 rounded-3xl border text-center space-y-2">
            <p className="text-sm font-bold text-white">Koi gaana filter se match nahi hua 🎧</p>
            <p className="text-xs text-gray-300">
              Filter reset karke dekho ya &ldquo;🌐 Web&rdquo; live catalog search try karo!
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchTerm('');
                setIndustryFilter('ALL');
              }}
              className="mt-2 px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold border border-white/20 cursor-pointer"
            >
              Show All Tracks
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {displayedSongs.map((song, idx) => {
              const isThisActive = playingTrack?.song.id === song.id;
              const isThisPlaying = isThisActive && Boolean(isTrackPlaying);
              const isThisLoading = isThisActive && Boolean(isTrackLoading);
              const isPicked = pickedSongId === song.id;
              const isSavedInPersonal = savedIdsSet.has(song.id);
              const industryBadgeColor =
                song.industry === 'Bollywood'
                  ? 'bg-amber-500/20 text-amber-200 border-amber-400/35'
                  : song.industry === 'Hindi Singles'
                  ? 'bg-sky-500/20 text-sky-200 border-sky-400/35'
                  : 'bg-purple-500/20 text-purple-200 border-purple-400/35';

              return (
                <div
                  key={`${selectedTab}-${song.id}-${idx}`}
                  onClick={() => triggerPlayOnSite(song)}
                  className={`glossy-tile p-4 rounded-2xl border flex flex-col justify-between gap-3 cursor-pointer group hover:-translate-y-0.5 active:scale-[0.99] transition-all duration-200 ${
                    isThisPlaying
                      ? 'border-emerald-400/75 ring-1 ring-emerald-400/45 shadow-[0_0_28px_rgba(16,185,129,0.22)]'
                      : song.featured
                      ? 'border-rose-400/60 ring-1 ring-rose-400/35 shadow-[0_0_28px_rgba(244,63,94,0.22)]'
                      : isPicked
                      ? 'border-amber-400/50 ring-1 ring-amber-400/25'
                      : 'border-white/20 hover:border-white/40'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center font-mono font-black text-xs flex-shrink-0 border transition-transform group-hover:scale-105 bg-cover bg-center ${
                          isThisPlaying
                            ? 'bg-emerald-500 text-black border-emerald-300 shadow-lg'
                            : song.featured
                            ? 'bg-gradient-to-br from-rose-600 to-amber-500 text-white border-rose-300/60 shadow-lg'
                            : 'bg-white/10 text-white border-white/20 group-hover:bg-white/20'
                        }`}
                        style={!isThisPlaying && song.artworkUrl ? { backgroundImage: `url(${song.artworkUrl})` } : undefined}
                      >
                        {isThisLoading ? (
                          '⏳'
                        ) : isThisPlaying ? (
                          <span className="inline-flex items-end gap-0.5 h-3.5">
                            <span className="w-0.5 h-full bg-black rounded-full eq-bar-1" />
                            <span className="w-0.5 h-full bg-black rounded-full eq-bar-2" />
                            <span className="w-0.5 h-full bg-black rounded-full eq-bar-3" />
                          </span>
                        ) : song.artworkUrl ? null : song.featured ? (
                          '❤️'
                        ) : (
                          String(idx + 1).padStart(2, '0')
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <h4 className="text-sm font-black text-white group-hover:text-emerald-300 transition-colors truncate">
                            {song.title}
                          </h4>
                          {song.tag && (
                            <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-rose-500/30 text-rose-100 border border-rose-400/45">
                              {song.tag}
                            </span>
                          )}
                        </div>
                        <p className="text-xs font-semibold text-gray-200 truncate">{song.artist}</p>
                        <p className="text-[11px] text-gray-300 truncate mt-0.5">
                          {song.sourceInfo}
                          {searchTerm.trim() && searchAcrossAll && song.moodName ? ` • ${song.moodIcon} ${song.moodName}` : ''}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded-md border flex-shrink-0 ${industryBadgeColor}`}
                    >
                      {song.industry}
                    </span>
                  </div>

                  {/* PLAY + PLAY NEXT + ADD QUEUE + SAVE TO 1/1 PLAYLIST + EXTERNAL LINKS */}
                  <div className="flex items-center justify-between gap-1.5 pt-2 border-t border-white/10 flex-wrap">
                    <div
                      data-testid={idx === 0 ? 'first-song-actions' : undefined}
                      className="flex items-center gap-1.5 flex-wrap"
                    >
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          triggerPlayOnSite(song);
                        }}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold transition cursor-pointer flex items-center gap-1 border active:scale-95 ${
                          isThisPlaying
                            ? 'bg-emerald-500 text-black border-emerald-300 shadow-[0_0_16px_rgba(16,185,129,0.4)]'
                            : isThisLoading
                            ? 'bg-amber-500/25 text-amber-100 border-amber-400/40'
                            : 'bg-white text-black hover:bg-rose-400 hover:text-black border-white shadow'
                        }`}
                      >
                        <span>{isThisLoading ? '⏳' : isThisPlaying ? '⏸' : '▶'}</span>
                        <span>{isThisLoading ? 'Loading' : isThisPlaying ? 'Playing' : 'Play'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onEnqueueSong?.(song, 'next');
                        }}
                        className="px-2 py-1 rounded-lg bg-white/[0.08] hover:bg-sky-500 text-slate-100 hover:text-black border border-white/15 text-[10px] font-bold transition cursor-pointer"
                        title="Play immediately next after current song"
                      >
                        ⏭ Next
                      </button>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onEnqueueSong?.(song, 'last');
                        }}
                        className="px-2 py-1 rounded-lg bg-sky-500/20 hover:bg-sky-500 text-sky-200 hover:text-black border border-sky-400/35 text-[10px] font-bold transition cursor-pointer"
                        title="Add to Up-Next Queue"
                      >
                        + Queue
                      </button>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleUserPlaylistSong?.(song);
                        }}
                        className={`px-2 py-1 rounded-lg border text-[10px] font-bold transition cursor-pointer ${
                          isSavedInPersonal
                            ? 'bg-pink-500/30 border-pink-400/55 text-pink-100 hover:bg-rose-500/40'
                            : 'bg-white/[0.07] hover:bg-pink-500/25 border-white/15 text-slate-200 hover:text-pink-100'
                        }`}
                        title={isSavedInPersonal ? 'Remove from your playlist' : 'Save to your 1/1 personal playlist'}
                      >
                        {isSavedInPersonal ? (selectedTab === 'my_playlist' ? '🗑 Remove' : '💖 Saved') : '+ My List'}
                      </button>
                    </div>

                    <div className="flex items-center gap-1">
                      {selectedTab === 'my_playlist' && !searchTerm.trim() && (
                        <>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onMoveUserPlaylistSong?.(idx, 'up');
                            }}
                            disabled={idx === 0}
                            className="w-6 h-6 rounded-md bg-white/10 disabled:opacity-30 text-[10px] text-white cursor-pointer"
                            title="Move song up"
                          >
                            ↑
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onMoveUserPlaylistSong?.(idx, 'down');
                            }}
                            disabled={idx === personalSongs.length - 1}
                            className="w-6 h-6 rounded-md bg-white/10 disabled:opacity-30 text-[10px] text-white cursor-pointer"
                            title="Move song down"
                          >
                            ↓
                          </button>
                        </>
                      )}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          openTrack(song, 'spotify');
                        }}
                        className="px-2 py-1 rounded-lg bg-emerald-500/15 hover:bg-emerald-500 text-emerald-200 hover:text-black border border-emerald-400/35 text-[10px] font-bold transition cursor-pointer"
                        title="Open in Spotify"
                      >
                        🟢
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          openTrack(song, 'youtube');
                        }}
                        className="px-2 py-1 rounded-lg bg-red-600/20 hover:bg-red-600 text-red-100 hover:text-white border border-red-400/35 text-[10px] font-bold transition cursor-pointer"
                        title="Open in YouTube"
                      >
                        ▶️
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {attachmentsSlot}

        {onBackToOverview && (
          <div className="flex justify-center pt-2">
            <button
              type="button"
              onClick={onBackToOverview}
              className="glossy-tile px-5 py-2.5 rounded-xl border border-white/20 text-xs font-bold text-white hover:text-sky-200 cursor-pointer transition"
            >
              ← Back to Overview
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
