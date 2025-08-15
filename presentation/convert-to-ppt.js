// PowerPoint Conversion Helper Script
// This script helps convert the HTML presentation to PowerPoint format

const presentationData = {
  title: "SmartSchool Connect: Unified Communication & Management Platform",
  slides: [
    {
      title: "SmartSchool Connect",
      subtitle: "A Unified Communication and Management Platform for Schools",
      content: [
        "Complete School Management Solution",
        "Enhanced Communication Systems", 
        "Data-Driven Decision Making",
        "Multilingual Support (English, Hindi, Telugu)"
      ],
      type: "title"
    },
    {
      title: "The Problem: What Schools Are Missing Today",
      content: {
        "Communication Breakdowns": [
          "Fragmented communication between teachers, students, and parents",
          "No real-time updates on student progress",
          "Missed important announcements and deadlines",
          "Language barriers in diverse communities"
        ],
        "Administrative Inefficiencies": [
          "Manual attendance tracking leading to errors",
          "Time-consuming grade management", 
          "Scattered assignment distribution",
          "No centralized data for decision making"
        ],
        "Financial Losses & Teacher Burnout": [
          "Manual fee collection processes",
          "Excessive paperwork and manual processes",
          "No recognition system for achievements",
          "Inadequate parent communication tools"
        ]
      },
      type: "problem"
    },
    {
      title: "The Cost of Not Having SmartSchool Connect",
      stats: {
        "40%": "Teacher time spent on admin tasks",
        "60%": "Increase in manual errors", 
        "25%": "Increase in operational costs",
        "$50K+": "Annual losses per school"
      },
      impacts: [
        "Time & Productivity: Delayed communication causing confusion",
        "Financial Impact: Delayed fee collections affecting cash flow",
        "Educational Quality: Reduced student engagement", 
        "Competitive Edge: Parents choosing tech-savvy schools"
      ],
      type: "cost"
    },
    {
      title: "SmartSchool Connect: Complete Solution",
      features: {
        "Role-Based Dashboards": "Customized interfaces for students, teachers, admins, and super admins",
        "Real-Time Communication": "WhatsApp, SMS, email integration with multilingual support",
        "Automated Processes": "Attendance, grades, assignments, and fee management",
        "Advanced Analytics": "Comprehensive reporting and data-driven insights"
      },
      tech: "React.js frontend • Java Spring Boot microservices • PostgreSQL database • JWT security • Stripe payments • Cloud infrastructure",
      type: "solution"
    },
    {
      title: "Teacher Dashboard: Empowering Educators",
      features: {
        "Smart Attendance": "One-click attendance with real-time sync and automated reports",
        "Assignment Hub": "Create, distribute, and track assignments with confirmation dialogs",
        "Parent Communication": "Direct messaging with automated translations",
        "Performance Analytics": "Student progress tracking with visual reports"
      },
      recognition: [
        "Star Teacher badges and Excellence awards",
        "Parent feedback ratings (5-star system)",
        "Professional development tracking",
        "Innovation Leader achievements"
      ],
      stats: {
        "60%": "Reduction in admin time",
        "95%": "Parent engagement improvement"
      },
      type: "dashboard"
    }
    // Additional slides would continue here...
  ]
};

// Function to generate PowerPoint XML structure
function generatePPTXStructure() {
  return `
<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:presentation xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" 
                xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" 
                xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">
  <p:sldMasterIdLst>
    <p:sldMasterId id="2147483648" r:id="rId1"/>
  </p:sldMasterIdLst>
  <p:sldIdLst>
    ${presentationData.slides.map((slide, index) => `
    <p:sldId id="${2147483649 + index}" r:id="rId${index + 2}"/>
    `).join('')}
  </p:sldIdLst>
  <p:sldSz cx="9144000" cy="6858000" type="screen4x3"/>
  <p:notesSz cx="6858000" cy="9144000"/>
</p:presentation>`;
}

// Instructions for manual PowerPoint creation
const pptInstructions = `
POWERPOINT CREATION INSTRUCTIONS:

1. SLIDE LAYOUT SUGGESTIONS:
   - Title Slide: Use "Title Slide" layout
   - Content Slides: Use "Title and Content" or "Two Content" layouts
   - Statistics: Use "Blank" layout with custom charts
   - Dashboard Previews: Use "Picture with Caption" layout

2. COLOR SCHEME:
   - Primary Blue: #2563eb
   - Secondary Blue: #1e40af  
   - Accent Green: #10b981
   - Warning Red: #ef4444
   - Background: White with blue gradients

3. FONTS:
   - Headers: Segoe UI, Bold, 44pt (title), 36pt (section headers)
   - Body Text: Segoe UI, Regular, 24pt
   - Captions: Segoe UI, Regular, 18pt

4. SLIDE TRANSITIONS:
   - Use "Fade" or "Push" transitions
   - Duration: 0.5 seconds
   - Apply to all slides

5. ANIMATIONS:
   - Bullet points: "Appear" animation with 0.2s delays
   - Charts: "Wipe" from left
   - Statistics: "Zoom" entrance effect

6. CHARTS FOR STATISTICS:
   - Use PowerPoint's built-in chart tools
   - Pie charts for percentages
   - Bar charts for comparisons
   - Line charts for trends

7. IMAGES AND ICONS:
   - Use PowerPoint's icon library
   - Dashboard screenshots should be high-resolution
   - Maintain consistent styling

8. MASTER SLIDE SETUP:
   - Company logo in header
   - Slide numbers in footer
   - Consistent color scheme
   - Standard margins and spacing
`;

console.log("PowerPoint Conversion Helper Loaded");
console.log("Use the presentationData object to create slides manually");
console.log("\nInstructions:", pptInstructions);

// Export for use in other contexts
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { presentationData, generatePPTXStructure, pptInstructions };
}