/* Runs before the first paint (added in the layout). It turns the laptop intro
   on only for a computer with a mouse or trackpad, a large enough window and no
   request for reduced motion. Everyone else sees the normal hero straight away. */
export const INTRO_SCRIPT = `try{document.documentElement.classList.add("js");var m=window.matchMedia;if(m("(hover: hover) and (pointer: fine)").matches&&!m("(prefers-reduced-motion: reduce)").matches&&innerWidth>=900&&innerHeight>=600){document.documentElement.dataset.intro="1"}}catch(e){}`;
