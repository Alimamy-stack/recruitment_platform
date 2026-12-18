const role = (label, aliases, evidence) => ({
  label, aliases, group: 'ThinkGreen role profiles',
  skills: evidence.map(([name, terms, action]) => ({name, terms, action})),
});

export const thinkgreenRoles = {
  product_design: role('Product Designer', ['product design', 'ui designer', 'ux designer', 'design portfolio'], [
    ['User research and design decisions', /\b(?:user research|user interviews?|usability tests?|user journey|design decisions?)\b/i, 'Describe one user need you investigated and one design decision it changed.'],
    ['Prototypes and interface design', /\b(?:figma|sketch|adobe xd|prototype|prototyping|wireframes?|design system)\b/i, 'Add a prototype or portfolio example and explain what you designed.'],
    ['Responsive or accessible delivery', /\b(?:responsive|adaptive design|accessibility|design handoff|mobile layout)\b/i, 'Show how you adapted one design for different screens or users.'],
  ]),
  marketing_sales: role('Marketing Manager & Salesperson', ['marketing manager', 'salesperson', 'sales and marketing', 'marketing and sales', 'sales representative', 'sales manager'], [
    ['Marketing strategy and campaigns', /\b(?:marketing strategy|campaign|email marketing|seo|social media|market research)\b/i, 'Describe a campaign or plan, its audience, and what you delivered.'],
    ['Client relationships and sales follow-up', /\b(?:crm|zoho|sales pipeline|leads|client relationships?|sales outreach)\b/i, 'Explain one piece of outreach or client follow-up and how you tracked it.'],
    ['Campaign or sales performance', /\b(?:roi|conversion rate|engagement rate|sales targets?|campaign report|sales analytics|revenue)\b/i, 'Show the outcome you measured or observed, and what you changed afterward.'],
  ]),
  frontend_dev: role('Software Developer: Front-End', ['front end developer', 'frontend developer', 'front end development', 'software developer front end', 'front end engineer'], [
    ['Responsive web interfaces', /\b(?:html|css|javascript|typescript|react|angular|responsive interface|front.end)\b/i, 'Describe a responsive interface you built, including the part you owned.'],
    ['Connecting the interface to data', /\b(?:rest api|api integration|axios|fetch api|asynchronous|state management)\b/i, 'Explain one interface you connected to an API and how you handled loading or errors.'],
    ['Browser testing and code collaboration', /\b(?:git|pull requests?|cross.browser|browser testing|accessibility|unit tests?)\b/i, 'Add a tested browser or accessibility fix and describe the change you contributed.'],
  ]),
  backend_dev: role('Software Developer: Back-End', ['back end developer', 'backend developer', 'back end development', 'software developer back end', 'back end engineer'], [
    ['Server logic and APIs', /\b(?:node\.js|python|java|django|flask|rest api|backend|server.side)\b/i, 'Describe an endpoint or server feature you built and its purpose.'],
    ['Data storage and protection', /\b(?:database schema|postgresql|sql|nosql|authentication|encryption|api security|database indexes?)\b/i, 'Explain one data design or protection decision, without exposing secrets.'],
    ['Deployment and troubleshooting', /\b(?:docker|cloud deployment|aws|azure|debugged|performance|integration tests?)\b/i, 'Describe a deployment, performance issue or bug and what you did to verify the fix.'],
  ]),
  ai_specialist: role('AI Specialist', ['ai specialised', 'artificial intelligence', 'machine learning engineer', 'ai engineer', 'ai developer'], [
    ['Data preparation and model building', /\b(?:machine learning|tensorflow|keras|pytorch|model training|feature engineering|training data)\b/i, 'Describe a problem you modeled, the data, and the part you implemented.'],
    ['Evaluation and limitations', /\b(?:validation set|test set|evaluation metrics?|precision|recall|benchmark|baseline|error analysis)\b/i, 'Add how you evaluated the model and one limitation you found.'],
    ['Deployment or communicating results', /\b(?:model deployment|inference|cloud ai|model monitoring|visualisation|visualization|presented results)\b/i, 'Describe how people used the model or how you explained its findings to them.'],
  ]),
  ux_research: role('UI/UX Researcher', ['user researcher', 'ux researcher', 'ui ux research', 'usability researcher', 'design researcher'], [
    ['Research planning and methods', /\b(?:research plan|user interviews?|usability tests?|surveys?|a\/b tests?|participant recruitment)\b/i, 'Explain which research method you chose, who participated, and why.'],
    ['Making sense of findings', /\b(?:thematic analysis|qualitative analysis|personas?|journey maps?|research synthesis|research findings)\b/i, 'Add one example of how you turned observations into a useful finding.'],
    ['Influencing design or accessibility', /\b(?:design recommendations?|accessible|accessibility|prototype testing|user needs)\b/i, 'Show one design or accessibility decision your research influenced.'],
  ]),
  impact_research: role('Researcher', ['climate researcher', 'environmental researcher', 'policy researcher', 'social researcher', 'research assistant'], [
    ['Research design and ethics', /\b(?:research methodology|research ethics|informed consent|literature review|study design|data privacy)\b/i, 'Describe the question, the method, and how you handled consent or data responsibly.'],
    ['Collecting and interpreting evidence', /\b(?:data collection|surveys?|interviews?|data synthesis|qualitative analysis|quantitative analysis|spss)\b/i, 'Explain what evidence you collected and one conclusion or limitation.'],
    ['Written research outputs', /\b(?:policy brief|research report|literature review|recommendations|research presentation)\b/i, 'Add one report, brief or presentation and who used it.'],
  ]),
  story_comms: role('Storyteller & Communications', ['storyteller', 'storyteller and communication', 'storytelling', 'journalist', 'communications writer', 'media producer'], [
    ['Creating and editing stories', /\b(?:case stud(?:y|ies)|blog posts?|articles?|press releases?|short videos?|newsletter|interviews?|stories|profiles?)\b/i, 'Choose a story, explain your role from idea to edit, and add a sample if you can share it.'],
    ['Writing for an audience and channel', /\b(?:audience|community voices?|messaging|editorial calendar|web content|social media|translated)\b/i, 'Describe who the story was for and how you adapted its style or channel.'],
    ['Distribution or evidence of impact', /\b(?:published|distributed|reader feedback|engagement|website|stakeholder report|campaign results?)\b/i, 'Say where the work appeared and what happened next, if you know. No need to invent numbers.'],
  ]),
  data_scientist: role('Data Scientist', ['data science', 'data scientist', 'statistical modelling', 'statistical modeling'], [
    ['Data preparation and programming', /\b(?:python|pandas|numpy|sql|dplyr|data cleaning|data wrangling|preprocessed)\b/i, 'Describe a dataset, how you prepared it, and which tools you used.'],
    ['Statistical or machine-learning analysis', /\b(?:regression|classification|clustering|machine learning|cross.validation|model evaluation|statistical analysis)\b/i, 'Show one model or analysis, the baseline you checked, and a limitation.'],
    ['Visualising and explaining results', /\b(?:tableau|power bi|matplotlib|seaborn|dashboard|data visuali[sz]ation|visuali[sz]ed)\b/i, 'Add a result you communicated and what decision it helped people make.'],
  ]),
  business_dev: role('Business Developer', ['business development', 'partnerships officer', 'partnerships manager', 'fundraising officer', 'business development manager'], [
    ['Finding partnership or funding opportunities', /\b(?:partnerships?|sponsorship|fundraising|funding opportunities|market research|prospects?)\b/i, 'Describe one opportunity you identified, why it fit, and who benefited.'],
    ['Proposals and relationship management', /\b(?:proposals?|pitches?|stakeholder engagement|crm|client relationships?|partner outreach)\b/i, 'Show one proposal or partner conversation and your contribution.'],
    ['Negotiation and outcomes', /\b(?:negotiat(?:ed|ion)|partnership agreements?|closed deals?|secured funding|revenue targets?)\b/i, 'Describe an agreement or outcome you helped achieve, without disclosing confidential details.'],
  ]),
  business_analyst: role('Business Analyst', ['business analyst', 'business analysis', 'process analyst', 'business process analysis', 'requirements analyst'], [
    ['Gathering and documenting requirements', /\b(?:business requirements|requirements gathering|stakeholder interviews?|user stories|requirements documentation)\b/i, 'Describe how you gathered requirements and checked them with the people involved.'],
    ['Mapping and improving processes', /\b(?:process mapping|business process|workflow|process documentation|process improvement|gap analysis)\b/i, 'Show one workflow you mapped and a change you recommended.'],
    ['Evaluating performance and decisions', /\b(?:kpis?|performance metrics?|excel|dashboard|process evaluation|reporting)\b/i, 'Name one measure you used and the decision it informed.'],
  ]),
};
