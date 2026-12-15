import { SectionErrorBoundary } from "@/components/common/ErrorBoundary";
import { AboutSchoolSection } from "@/pages/Home/components/AboutSchoolSection";
import { SchoolSessionSection } from "@/pages/Home/components/SchoolSessionSection";
/**
 * HSKY Home Page component.
 */
export const HomePage = () => {
  return (
    <div className="w-full">
      <SectionErrorBoundary sectionName="HomeAboutSchool">
        <AboutSchoolSection />
      </SectionErrorBoundary>
      <SectionErrorBoundary sectionName="HomeSchoolSession">
        <SchoolSessionSection />
      </SectionErrorBoundary>
    </div>
  );
};

export default HomePage;
