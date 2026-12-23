import type { Experience } from "./professional";

export const academic: Record<string, Experience> = {
  master: {
    title: "Master's Degree in Computer Science",
    company: "UFSCar (Federal University of São Carlos)",
    location: "São Carlos, São Paulo, Brazil",
    startDate: "03/2017",
    endDate: "06/2020",
    description: [
      `Explored cross-platform web and mobile development through the creation of multiple proof-of-concept apps using various frameworks.`,
      `Conducted extensive interviews with software industry professionals to gather insights and inform research within the field.`,
    ],
    workedWith: [
      "React.js",
      "React Native",
      "Vue",
      "Ionic",
      "NativeScript",
      "Java",
      "Xamarin",
      "C#",
      "JavaScript",
      "Flutter",
      "Kotlin",
      "Weex",
    ],
  },
  mentor: {
    title: "Graduate Student Mentor",
    company:
      "IFSP (Federal Institute of Science, Technology and Education of São Paulo)",
    location: "Piracicaba, São Paulo, Brazil",
    startDate: "09/2017",
    endDate: "12/2018",
    description: [
      `Mentored a student building a Kotlin/Kotlin Native Android app for their graduation project, and designed a six-week virtual course on Agile methodologies.`,
    ],
    workedWith: ["Kotlin", "Kotlin/Native", "Android SDK"],
  },
  bach: {
    title: "Bachelor of Technology Degree in Systems Engineering",
    company:
      "IFSP (Federal Institute of Science, Technology and Education of São Paulo)",
    location: "Piracicaba, São Paulo, Brazil",
    startDate: "03/2014",
    endDate: "12/2016",
    description: [
      `For my final project, developed a full-stack e-commerce solution with a Windows PoS, using .NET, Entity Framework, Razor, and XAML, to address inventory management challenges with a shared database.`,
      `For a scholarship project, developed a Windows XAML app and an Android app with websockets to control projected images for product highlighting in an Inverse Augmented Reality proof-of-concept.`,
      `Developed and implemented a .NET Razor/Entity Framework web platform for scheduling student monitoring sessions, used by the campus for two years.`,
    ],
  },
  monitor: {
    title: "Monitor of Web Development",
    company:
      "IFSP (Federal Institute of Science, Technology and Education of São Paulo)",
    location: "Piracicaba, São Paulo, Brazil",
    startDate: "08/2016",
    endDate: "12/2016",
    description: [
      `Served as a scholarship-funded Web Development class monitor, supporting fellow students on their .NET Razor, jQuery, and PHP projects.`,
      `Helped debug and review student code, reinforcing fundamentals in server-side rendering, DOM manipulation, and back-end integration.`,
    ],
  },
};
