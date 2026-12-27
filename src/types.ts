export type Tab = 'home' | 'projects' | 'experience' | 'research' | 'resume' | 'about' | 'contact';

export type Theme = 'dark' | 'light';

export interface ProjectCard {
  id: string;
  title: string;
  description: string;
  date: string;
  image?: string;
  /** Muted looping clip shown on the card instead of `image`, which then
      serves as the poster while the clip loads. */
  video?: string;
  tags?: string[];
  inProgress?: boolean;
}
