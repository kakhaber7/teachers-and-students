/** One set: 24px grid, 2px round strokes, always next to a text label. */
function Icon({ path }: { path: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      className="size-6 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={path} />
    </svg>
  );
}

export const HomeIcon = () => <Icon path="M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z" />;
export const CalendarIcon = () => <Icon path="M5 6h14a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1zM4 11h16M8 3v5M16 3v5" />;
export const ChatIcon = () => <Icon path="M5 5h14a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1h-7l-5 4v-4H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z" />;
export const ClassesIcon = () => <Icon path="M12 7c-2-1.600-4.600-2-8-2v13c3.400 0 6 .4 8 2 2-1.600 4.600-2 8-2V5c-3.400 0-6 .4-8 2zM12 7v13" />;
export const ProfileIcon = () => <Icon path="M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.500 21c.5-4 3.500-6 7.500-6s7 2 7.500 6" />;
export const TeacherIcon = () => <Icon path="M12 5L2.500 10l9.500 5 9.500-5zM6.500 12.500V17c3 2.300 8 2.300 11 0v-4.500" />;
export const MenuIcon = () => <Icon path="M4 7h16M4 12h16M4 17h16" />;
export const CheckIcon = () => <Icon path="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM8 12.500l2.700 2.700L16 9.800" />;
