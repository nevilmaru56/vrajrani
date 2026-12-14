import Hero from "@/components/Hero";
import LaptopStory from "@/components/story/LaptopStory";
import Story from "@/components/story/Story";
import WhereNext from "@/components/WhereNext";

/* The landing page is the story. Everything else has its own page. */
export default function Home() {
  return (
    <>
      <LaptopStory>
        <Hero />
      </LaptopStory>
      <Story />
      <WhereNext />
    </>
  );
}
