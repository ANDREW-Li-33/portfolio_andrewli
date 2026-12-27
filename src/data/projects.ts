import type { ProjectCard } from '../types';

export const PROJECTS: ProjectCard[] = [
  {
    id: 'john-stockbot',
    title: 'Basketball Rebounding Robot',
    description:
      'Wheeled robot that catches missed shots mid-air, and fires it back to the user.',
    image: '/images/john-stockbot/card_poster.jpg',
    video: '/videos/john-stockbot/card.mp4',
    date: 'Sep 2025 → present',
    inProgress: true,
    tags: ['Teensy 4.1', 'BLDC + CAN', 'Fusion 360', 'ROS2'],
  },
  {
    id: 'robot-trust-study',
    title: 'Human-Robot Trust Study',
    description:
      'An HRI study on how a delivery robot\'s explanations affect trust under correct and incorrect behavior',
    image: '/images/robot-trust-study/card_poster.jpg',
    video: '/videos/robot-trust-study/card.mp4',
    date: 'Dec 2026',
    tags: ['MuJoCo', 'Python', 'User study', 'ANOVA'],
  },
];

export const MINI_PROJECTS: ProjectCard[] = [
  {
    id: 'stair-bot',
    title: 'Stair Climbing Robot',
    description: 'A robot that climbs stairs.',
    image: 'completed_chassis_uti0xi.png',
    date: 'Jul 2024',
    tags: ['Scissor lift', 'NEMA17'],
  },
  {
    id: 'vex-gui',
    title: 'Telemetry GUI',
    description: 'GUI displaying VEX motor and sensor telemetry.',
    image: 'short_vex_gui_zwkf1p.png',
    date: 'Jan 2023',
    tags: ['VEX V5', 'C++'],
  },
];

export const PRINTS: ProjectCard[] = [
  {
    id: 'anki-controller-charging-stand',
    title: 'Anki Controller Charging Stand',
    description: 'A travel case for my sister\'s 8BitDo controller, made as a birthday gift before she left for med school.',
    image: '/images/anki-controller-charging-stand/anki_controller_charging_stand_case.jpg',
    date: 'Aug 2026',
    tags: ['Fusion 360', '3D print'],
  },
  {
    id: 'pocket-item-holder',
    title: 'Pocket Item Holder',
    description: 'A shelf-mounted holder for my wallet, keys, chapstick, and earbuds.',
    image: '/images/pocket-item-holder/pocket_item_holder_close.jpg',
    date: 'Jul 2026',
    tags: ['Fusion 360', '3D print'],
  },
  {
    id: 'marker-holder',
    title: 'Custom Marker Holder',
    description: 'A modular, stackable holder for alcohol markers.',
    image: '/images/marker-holder/marker_holder_upright.jpg',
    date: 'Jul 2026',
    tags: ['Fusion 360', '3D print'],
  },
  {
    id: 'toiletry-holder',
    title: 'Toiletry Holder',
    description: 'Countertop holders for contact lens and skincare essentials.',
    image: '/images/toiletry-holder/toiletry_holder_result.jpg',
    date: 'May 2025',
    tags: ['Fusion 360', '3D print'],
  },
  {
    id: 'printer-upgrades',
    title: '3D printer upgrades',
    description: 'Upgrades for my Ender 3.',
    image: 'short_printer_upgrades_ldeimh.png',
    date: 'Dec 2024',
    tags: ['Ender 3', 'SKR Mini', 'CR-Touch'],
  },
  {
    id: 'bedframe-holder',
    title: 'Bedframe phone holder',
    description: 'A bedframe-clamp holder for my AirPods and iPhone.',
    image: 'short_iphone_bedframe_holder_wgnm1a.png',
    date: 'Sep 2024',
    tags: ['Fusion 360', '3D print'],
  },
];

export const ALL_PROJECTS: ProjectCard[] = [...PROJECTS, ...MINI_PROJECTS, ...PRINTS];
