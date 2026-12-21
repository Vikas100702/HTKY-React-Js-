import { SectionErrorBoundary } from "@/components/common/ErrorBoundary";
import { AboutSchoolSection } from "@/pages/Home/components/AboutSchoolSection";
import { SchoolSessionSection } from "@/pages/Home/components/SchoolSessionSection";
import { SchoolClassesSection } from "./components/SchoolClassesSection";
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
      <SectionErrorBoundary sectionName="HomeClasses">
        <SchoolClassesSection />
      </SectionErrorBoundary>
    </div>
  );
};

export default HomePage;
