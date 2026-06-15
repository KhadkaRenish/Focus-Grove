import { FocusCategory, FocusTemplate, TreeType, WorkMode } from "@/lib/types";

export type FieldType = "text" | "textarea" | "select" | "date" | "url" | "number";

export type RoleField = {
  key: string;
  label: string;
  type: FieldType;
  options?: string[];
};

export type WorkModeConfig = {
  mode: WorkMode;
  rewardTree: TreeType;
  defaultCategory: FocusCategory;
  templates: string[];
  checklist: string[];
  fields: RoleField[];
  helperTitle: string;
  helperStats: string[];
};

export const externalLinkFields: RoleField[] = [
  { key: "jira", label: "Jira ticket", type: "url" },
  { key: "github", label: "GitHub PR", type: "url" },
  { key: "figma", label: "Figma file", type: "url" },
  { key: "googleDoc", label: "Google Doc", type: "url" },
  { key: "testrail", label: "TestRail case", type: "url" },
  { key: "slack", label: "Slack thread", type: "url" },
  { key: "notion", label: "Notion page", type: "url" }
];

export const blockerSuggestions = [
  "Requirement unclear",
  "Environment issue",
  "Need access",
  "Waiting for review",
  "Test data issue",
  "Design dependency",
  "Candidate response pending"
];

export const workModeConfigs: Record<WorkMode, WorkModeConfig> = {
  "Software Engineer": {
    mode: "Software Engineer",
    rewardTree: "Circuit Pine",
    defaultCategory: "Coding",
    helperTitle: "Engineering focus helper",
    helperStats: ["Coding minutes", "PR-linked sessions", "Bug fixes", "Technical notes"],
    templates: ["Build new feature", "Fix bug", "Code review", "Refactor code", "Write documentation", "Study technical concept", "Debug production issue", "Prepare technical interview", "System design practice"],
    checklist: ["Understand requirement", "Break task into smaller steps", "Write or update code", "Run local tests", "Review edge cases", "Commit changes", "Write notes or summary"],
    fields: [
      { key: "ticketLink", label: "GitHub/Jira ticket link", type: "url" },
      { key: "branchName", label: "Branch name", type: "text" },
      { key: "prLink", label: "PR link", type: "url" },
      { key: "technicalNotes", label: "Technical notes", type: "textarea" },
      { key: "blockerNotes", label: "Blocker notes", type: "textarea" }
    ]
  },
  "Product Manager": {
    mode: "Product Manager",
    rewardTree: "Roadmap Oak",
    defaultCategory: "Planning",
    helperTitle: "Product planning helper",
    helperStats: ["Planning minutes", "High priority sessions", "Stakeholder updates", "PRD work"],
    templates: ["Write product requirement document", "Roadmap planning", "Sprint planning", "Backlog grooming", "User story writing", "Acceptance criteria writing", "Market research", "Stakeholder update", "Meeting preparation", "Feature prioritization"],
    checklist: ["Define goal", "Identify user problem", "Write key requirements", "Add acceptance criteria", "Identify risks", "Define next action", "Prepare stakeholder summary"],
    fields: [
      { key: "featureName", label: "Feature name", type: "text" },
      { key: "priority", label: "Priority", type: "select", options: ["Low", "Medium", "High", "Critical"] },
      { key: "businessImpact", label: "Business impact", type: "textarea" },
      { key: "userImpact", label: "User impact", type: "textarea" },
      { key: "stakeholders", label: "Stakeholders", type: "text" },
      { key: "deadline", label: "Deadline", type: "date" },
      { key: "moscow", label: "MoSCoW priority", type: "select", options: ["Must have", "Should have", "Could have", "Won't have"] },
      { key: "impactEffort", label: "Impact vs Effort", type: "select", options: ["High impact / low effort", "High impact / high effort", "Low impact / low effort", "Low impact / high effort"] },
      { key: "notes", label: "Notes", type: "textarea" }
    ]
  },
  "QA Engineer": {
    mode: "QA Engineer",
    rewardTree: "Test Case Bamboo",
    defaultCategory: "Testing",
    helperTitle: "QA execution helper",
    helperStats: ["Testing minutes", "Test cases executed", "Bugs found", "Blocked tests"],
    templates: ["Write test cases", "Execute test cases", "Regression testing", "Smoke testing", "Bug reproduction", "Bug verification", "Release validation", "Exploratory testing", "API testing", "UAT support"],
    checklist: ["Understand requirement", "Identify test scenarios", "Prepare test data", "Execute test steps", "Record actual result", "Compare with expected result", "Log bug if needed", "Update test status"],
    fields: [
      { key: "testCaseId", label: "Test case ID", type: "text" },
      { key: "requirementId", label: "Requirement ID", type: "text" },
      { key: "buildVersion", label: "Build version", type: "text" },
      { key: "environment", label: "Environment", type: "select", options: ["Dev", "QA", "Staging", "Production"] },
      { key: "testResult", label: "Test result", type: "select", options: ["Pass", "Fail", "Blocked", "Not executed"] },
      { key: "bugLink", label: "Bug link", type: "url" },
      { key: "casesExecuted", label: "Test cases executed", type: "number" },
      { key: "passedCount", label: "Passed count", type: "number" },
      { key: "failedCount", label: "Failed count", type: "number" },
      { key: "blockedCount", label: "Blocked count", type: "number" },
      { key: "bugsFound", label: "Bugs found", type: "number" },
      { key: "riskNotes", label: "Risk notes", type: "textarea" },
      { key: "testingNotes", label: "Testing notes", type: "textarea" }
    ]
  },
  "QA Automation Engineer": {
    mode: "QA Automation Engineer",
    rewardTree: "Automation Maple",
    defaultCategory: "Automation",
    helperTitle: "Automation productivity dashboard",
    helperStats: ["Automated tests worked on", "Flaky tests fixed", "Scripts created", "CI failures investigated"],
    templates: ["Write automation script", "Fix flaky test", "Update automation framework", "Run regression suite", "Debug failed pipeline", "Create test data utility", "API automation", "UI automation", "Performance test script", "Review automation report"],
    checklist: ["Identify automation scope", "Choose test scenario", "Write/update script", "Run test locally", "Debug failures", "Validate selectors/test data", "Push code", "Review CI result", "Document changes"],
    fields: [
      { key: "framework", label: "Framework", type: "select", options: ["Playwright", "Cypress", "Selenium", "Appium", "RestAssured", "Postman/Newman", "TestNG/JUnit"] },
      { key: "pipelineLink", label: "Pipeline link", type: "url" },
      { key: "testSuiteName", label: "Test suite name", type: "text" },
      { key: "failureReason", label: "Failure reason", type: "textarea" },
      { key: "flakyStatus", label: "Flaky test status", type: "select", options: ["Not flaky", "Suspected flaky", "Fixed flaky", "Needs monitoring"] },
      { key: "scriptsCreated", label: "Scripts created", type: "number" },
      { key: "flakyFixed", label: "Flaky tests fixed", type: "number" },
      { key: "regressionSessions", label: "Regression sessions completed", type: "number" },
      { key: "automationNotes", label: "Automation notes", type: "textarea" }
    ]
  },
  HR: {
    mode: "HR",
    rewardTree: "People Blossom",
    defaultCategory: "Recruiting",
    helperTitle: "HR operations helper",
    helperStats: ["Candidates reviewed", "Interviews prepared", "Documents completed", "Follow-ups pending"],
    templates: ["Resume screening", "Candidate shortlisting", "Interview scheduling", "Interview note preparation", "Offer letter review", "Onboarding checklist", "Employee document review", "Policy update", "Training planning", "Performance review preparation"],
    checklist: ["Define role or HR task", "Review documents/candidates", "Capture important notes", "Identify follow-up action", "Prepare email/message draft", "Update tracker", "Complete next step"],
    fields: [
      { key: "candidateName", label: "Candidate name", type: "text" },
      { key: "roleTitle", label: "Role title", type: "text" },
      { key: "interviewStage", label: "Interview stage", type: "text" },
      { key: "hiringManager", label: "Hiring manager", type: "text" },
      { key: "hrStatus", label: "Status", type: "select", options: ["Screening", "Interview", "Selected", "Rejected", "On hold"] },
      { key: "followUpDate", label: "Follow-up date", type: "date" },
      { key: "candidatesReviewed", label: "Candidates reviewed", type: "number" },
      { key: "interviewsPrepared", label: "Interviews prepared", type: "number" },
      { key: "documentsCompleted", label: "Documents completed", type: "number" },
      { key: "followUpsPending", label: "Follow-ups pending", type: "number" },
      { key: "notes", label: "Notes", type: "textarea" }
    ]
  },
  Designer: {
    mode: "Designer",
    rewardTree: "Pixel Sakura",
    defaultCategory: "Design",
    helperTitle: "Designer analytics",
    helperStats: ["Design sessions completed", "Screens worked on", "Review sessions", "Handoff-ready tasks"],
    templates: ["Create wireframe", "Design UI screen", "Update design system", "Review Figma file", "Create prototype", "User research", "Competitor design analysis", "Fix UI feedback", "Prepare design handoff", "Accessibility review"],
    checklist: ["Define design goal", "Review requirement", "Create rough layout", "Improve visual hierarchy", "Check spacing and typography", "Review accessibility", "Prepare handoff notes", "Export/share design"],
    fields: [
      { key: "figmaLink", label: "Figma link", type: "url" },
      { key: "screenName", label: "Screen name", type: "text" },
      { key: "designStatus", label: "Design status", type: "select", options: ["Idea", "Wireframe", "In progress", "Review", "Final", "Handoff ready"] },
      { key: "feedbackNotes", label: "Feedback notes", type: "textarea" },
      { key: "componentUsed", label: "Design system component used", type: "text" },
      { key: "screensWorkedOn", label: "Screens worked on", type: "number" },
      { key: "reviewSessions", label: "Review sessions", type: "number" },
      { key: "handoffReadyTasks", label: "Handoff-ready tasks", type: "number" }
    ]
  },
  "General Focus": {
    mode: "General Focus",
    rewardTree: "Classic Grove Tree",
    defaultCategory: "Learning",
    helperTitle: "General focus helper",
    helperStats: ["Focus minutes", "Completed tasks", "Deep work sessions", "Notes captured"],
    templates: ["Deep work", "Learning block", "Documentation", "Meeting preparation", "Admin cleanup", "Planning session"],
    checklist: ["Define goal", "Prepare workspace", "Work on the next step", "Capture notes", "Identify next action"],
    fields: [{ key: "notes", label: "Notes", type: "textarea" }]
  }
};

export const defaultFocusTemplates: FocusTemplate[] = [
  { id: "template-deep-coding", name: "Deep Coding", duration: 50, workMode: "Software Engineer", category: "Coding", treeType: "Circuit Pine" },
  { id: "template-bug-fix", name: "Bug Fix Sprint", duration: 30, workMode: "Software Engineer", category: "Coding", treeType: "Circuit Pine" },
  { id: "template-regression", name: "Regression Testing", duration: 45, workMode: "QA Engineer", category: "Testing", treeType: "Test Case Bamboo" },
  { id: "template-resume", name: "Resume Screening", duration: 25, workMode: "HR", category: "Recruiting", treeType: "People Blossom" },
  { id: "template-design-review", name: "Design Review", duration: 40, workMode: "Designer", category: "Design", treeType: "Pixel Sakura" },
  { id: "template-meeting-prep", name: "Meeting Prep", duration: 20, workMode: "Product Manager", category: "Meeting Prep", treeType: "Roadmap Oak" }
];
