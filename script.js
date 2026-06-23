const generateBtn = document.getElementById('generateBtn');
const generateResumeBtn = document.getElementById('generateResumeBtn');
const toggleReportBtn = document.getElementById('toggleReportBtn');
const saveDraftBtn = document.getElementById('saveDraftBtn');
const scoreText = document.getElementById('scoreText');
const progressFill = document.getElementById('progressFill');
const scoreValue = document.getElementById('scoreValue');
const scoreCaption = document.getElementById('scoreCaption');
const heroScore = document.getElementById('heroScore');
const insight1 = document.getElementById('insight1');
const insight2 = document.getElementById('insight2');
const insight3 = document.getElementById('insight3');
const statusMessage = document.getElementById('statusMessage');
const jobDescriptionInput = document.getElementById('jobDescription');
const resumePreview = document.getElementById('resumePreview');
const previewContent = document.getElementById('previewContent');
const atsReport = document.getElementById('atsReport');
const reportSummary = document.getElementById('reportSummary');
const reportDetails = document.getElementById('reportDetails');
const tailorBtn = document.getElementById('tailorBtn');
const checkKeywordsBtn = document.getElementById('checkKeywordsBtn');
const downloadBtn = document.getElementById('downloadBtn');
const refreshInterviewBtn = document.getElementById('refreshInterviewBtn');
const questionList = document.getElementById('questionList');
const addJobBtn = document.getElementById('addJobBtn');

const stopwords = new Set([
    'the', 'and', 'for', 'with', 'that', 'this', 'from', 'your', 'about', 'will', 'have',
    'you', 'are', 'that', 'their', 'skills', 'use', 'useful', 'manage', 'based', 'experience',
    'role', 'job', 'work', 'year', 'years', 'team', 'project', 'projects'
]);

function setStatus(message, isSuccess = true) {
    if (statusMessage) {
        statusMessage.textContent = message;
        statusMessage.style.color = isSuccess ? '#0f6fff' : '#ef4444';
    }
}

function getNormalizedWords(text) {
    if (!text) return [];
    return text
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, ' ')
        .split(/\s+/)
        .filter((word) => word.length > 3 && !stopwords.has(word));
}

function calculateScore() {
    const fullNameEl = document.getElementById('fullName');
    const jobRoleEl = document.getElementById('jobRole');
    const summaryEl = document.getElementById('summary');
    const skillsEl = document.getElementById('skills');
    const emailEl = document.getElementById('email');

    const fullName = fullNameEl ? fullNameEl.value.trim() : '';
    const jobRole = jobRoleEl ? jobRoleEl.value.trim() : '';
    const summary = summaryEl ? summaryEl.value.trim() : '';
    const skills = skillsEl ? skillsEl.value.trim() : '';
    const email = emailEl ? emailEl.value.trim() : '';

    let score = 35;

    if (fullName) score += 12;
    if (jobRole) score += 14;
    if (summary.length >= 80) score += 14;
    if (skills) score += 12;
    if (email && email.includes('@')) score += 6;

    const summaryLower = summary.toLowerCase();
    if (summaryLower.includes('led') || summaryLower.includes('managed') || summaryLower.includes('developed')) score += 5;
    if (skills.toLowerCase().includes('python') || skills.toLowerCase().includes('sql') || skills.toLowerCase().includes('excel')) score += 4;

    return Math.min(score, 98);
}

function buildResumePreview() {
    const fullNameEl = document.getElementById('fullName');
    const jobRoleEl = document.getElementById('jobRole');
    const emailEl = document.getElementById('email');
    const summaryEl = document.getElementById('summary');
    const skillsEl = document.getElementById('skills');

    const fullName = fullNameEl ? fullNameEl.value.trim() : '';
    const jobRole = jobRoleEl ? jobRoleEl.value.trim() : '';
    const email = emailEl ? emailEl.value.trim() : '';
    const summary = summaryEl ? summaryEl.value.trim() : '';
    const skills = skillsEl ? skillsEl.value.trim() : '';

    if (resumePreview) {
        resumePreview.classList.remove('hidden');
    }
    if (previewContent) {
        previewContent.innerHTML = `
            <strong>${fullName || 'Your Name'}</strong><br>
            <em>${jobRole || 'Target Role'}</em><br>
            <span>${email || 'you@example.com'}</span>
            <p>${summary || 'Write a concise, achievement-oriented summary that highlights your strongest results and keywords.'}</p>
            <p><strong>Skills:</strong> ${skills || 'Communication, Leadership, Problem Solving'}</p>
        `;
    }
}

function updateInsights(score) {
    if (!insight1 || !insight2 || !insight3) return;
    if (score >= 85) {
        insight1.textContent = 'Excellent keyword alignment for this role.';
        insight2.textContent = 'Achievements and metrics are clearly highlighted.';
        insight3.textContent = 'Formatting is ATS-friendly and easy to scan.';
    } else if (score >= 70) {
        insight1.textContent = 'Add a few more role-specific keywords.';
        insight2.textContent = 'Include measurable results in your experience section.';
        insight3.textContent = 'Simplify formatting for better parsing.';
    } else {
        insight1.textContent = 'Add the job title and core skills to improve match.';
        insight2.textContent = 'Expand your summary with more impact-driven language.';
        insight3.textContent = 'Reduce tables and graphics to improve ATS readability.';
    }
}

function analyzeATS() {
    const jobRoleEl = document.getElementById('jobRole');
    const summaryEl = document.getElementById('summary');
    const skillsEl = document.getElementById('skills');

    const resumeText = [
        jobRoleEl ? jobRoleEl.value : '',
        summaryEl ? summaryEl.value : '',
        skillsEl ? skillsEl.value : '',
    ].join(' ');
    
    if (!jobDescriptionInput) return null;
    const jobText = jobDescriptionInput.value.trim();

    if (!jobText) {
        setStatus('Paste a job description to check ATS match.', false);
        return null;
    }

    const jobKeywords = Array.from(new Set(getNormalizedWords(jobText)));
    const resumeKeywords = new Set(getNormalizedWords(resumeText));

    const matched = jobKeywords.filter((keyword) => resumeKeywords.has(keyword));
    const missing = jobKeywords.filter((keyword) => !resumeKeywords.has(keyword));
    const matchRatio = jobKeywords.length ? matched.length / jobKeywords.length : 0;

    const atsScore = Math.round(Math.min(100, 60 + matchRatio * 40 + calculateScore() * 0.2));

    if (scoreText) scoreText.textContent = `${atsScore}%`;
    if (scoreValue) scoreValue.textContent = `${atsScore}%`;
    if (heroScore) heroScore.textContent = `${atsScore}%`;
    if (progressFill) progressFill.style.width = `${atsScore}%`;
    if (scoreCaption) {
        scoreCaption.textContent = `ATS match is ${atsScore}%. ${matched.length} keyword${matched.length === 1 ? '' : 's'} found.`;
    }

    const maxDegrees = Math.min(360, atsScore * 3.6);
    const ring = document.querySelector('.score-ring');
    if (ring) {
        ring.style.background = `conic-gradient(var(--primary) ${maxDegrees}deg, #dbeafe 0deg)`;
    }

    if (reportSummary) {
        reportSummary.textContent = `Matched ${matched.length} of ${jobKeywords.length} important keywords. ${missing.length ? 'Missing ' + Math.min(5, missing.length) + ' key terms.' : 'Great keyword coverage.'}`;
    }
    if (reportDetails) {
        reportDetails.innerHTML = `
            <li>Keyword coverage: ${matched.length} / ${jobKeywords.length}</li>
            <li>Top matched terms: ${matched.slice(0, 6).join(', ') || 'None yet'}</li>
            <li>Suggested terms to add: ${missing.slice(0, 6).join(', ') || 'Your resume is well aligned'}</li>
        `;
    }

    if (atsReport) {
        atsReport.classList.remove('hidden');
    }
    setStatus('ATS analysis completed');
    return { atsScore, matched, missing };
}

function updateScoreUI() {
    const score = calculateScore();

    if (scoreText) scoreText.textContent = `${score}%`;
    if (scoreValue) scoreValue.textContent = `${score}%`;
    if (heroScore) heroScore.textContent = `${score}%`;
    if (progressFill) progressFill.style.width = `${score}%`;

    const ring = document.querySelector('.score-ring');
    if (ring) {
        ring.style.background = `conic-gradient(var(--primary) ${score * 3.6}deg, #dbeafe 0deg)`;
    }

    if (scoreCaption) {
        if (score >= 85) {
            scoreCaption.textContent = 'Your resume is highly optimized for ATS systems.';
        } else if (score >= 70) {
            scoreCaption.textContent = 'Good baseline. A few edits can push your score higher.';
        } else {
            scoreCaption.textContent = 'More tailoring is needed to improve ATS match.';
        }
    }

    updateInsights(score);
}

function syncTemplate(name) {
    document.body.dataset.template = name;
    setStatus(`Template switched to ${name} view`);
}

function applyFilter(filter) {
    document.querySelectorAll('.job-item').forEach((item) => {
        const matches = filter === 'all' || item.dataset.status === filter;
        item.classList.toggle('hidden', !matches);
    });
}

function refreshInterviewQuestions() {
    if (!questionList) return;
    const questions = [
        'Describe a time you solved a hard problem with limited information.',
        'How would you improve our product for better user adoption?',
        'Tell me about a time you managed up to keep a project on track.',
        'What analytics tools do you rely on and why?',
        'Share an example of a process you automated successfully.',
    ];

    const items = [...questionList.querySelectorAll('li')];
    items.forEach((item, index) => {
        item.textContent = questions[(index + Math.floor(Math.random() * questions.length)) % questions.length];
    });
    setStatus('Interview prep refreshed');
}

function addJobToTracker() {
    const appliedColumn = document.querySelector('.pipeline-column[data-status="applied"]');
    if (!appliedColumn) return;
    const jobItem = document.createElement('div');
    jobItem.className = 'pipeline-item job-item';
    jobItem.dataset.status = 'applied';
    jobItem.textContent = 'New Role Application';

    const badge = document.createElement('span');
    badge.textContent = '1';
    jobItem.appendChild(badge);

    appliedColumn.appendChild(jobItem);
    setStatus('Added a new tracked job');
}

function downloadResume() {
    const fullNameEl = document.getElementById('fullName');
    const jobRoleEl = document.getElementById('jobRole');
    const emailEl = document.getElementById('email');
    const summaryEl = document.getElementById('summary');
    const skillsEl = document.getElementById('skills');

    const fullName = fullNameEl ? fullNameEl.value.trim() : 'Your Name';
    const jobRole = jobRoleEl ? jobRoleEl.value.trim() : 'Target Role';
    const email = emailEl ? emailEl.value.trim() : 'you@example.com';
    const summary = summaryEl ? summaryEl.value.trim() : 'Professional summary goes here.';
    const skills = skillsEl ? skillsEl.value.trim() : 'Skills list goes here.';

    const printWindow = window.open('', '_blank');
    if (!printWindow) {
        setStatus('Popup blocked! Please allow popups to export PDF.', false);
        return;
    }

    printWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>${fullName} - Resume</title>
            <style>
                body {
                    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                    line-height: 1.6;
                    color: #0f172a;
                    max-width: 800px;
                    margin: 0 auto;
                    padding: 40px 20px;
                }
                header {
                    border-bottom: 2px solid #0f6fff;
                    padding-bottom: 20px;
                    margin-bottom: 30px;
                }
                .name {
                    font-size: 2.5rem;
                    font-weight: 700;
                    margin: 0;
                    color: #0f172a;
                }
                .role {
                    font-size: 1.25rem;
                    color: #0f6fff;
                    margin: 5px 0 10px 0;
                    font-weight: 600;
                    text-transform: uppercase;
                    letter-spacing: 0.05em;
                }
                .contact {
                    font-size: 0.95rem;
                    color: #64748b;
                }
                section {
                    margin-bottom: 30px;
                }
                h2 {
                    font-size: 1.25rem;
                    color: #0f172a;
                    border-bottom: 1px solid #dbe5f5;
                    padding-bottom: 8px;
                    margin-top: 0;
                    margin-bottom: 15px;
                    text-transform: uppercase;
                    letter-spacing: 0.05em;
                }
                p {
                    margin: 0 0 15px 0;
                    color: #334155;
                    text-align: justify;
                }
                .skills-container {
                    display: flex;
                    flex-wrap: wrap;
                    gap: 8px;
                    margin-top: 10px;
                }
                .skill-tag {
                    background: #eef5ff;
                    color: #0f6fff;
                    padding: 4px 10px;
                    border-radius: 6px;
                    font-size: 0.9rem;
                    font-weight: 500;
                }
                @media print {
                    body {
                        padding: 20px 0;
                    }
                    @page {
                        margin: 2cm;
                    }
                }
            </style>
        </head>
        <body>
            <header>
                <h1 class="name">${fullName}</h1>
                <div class="role">${jobRole}</div>
                <div class="contact">Email: ${email}</div>
            </header>
            
            <section>
                <h2>Professional Summary</h2>
                <p>${summary}</p>
            </section>
            
            <section>
                <h2>Skills & Expertise</h2>
                <div class="skills-container">
                    ${skills.split(',').map(s => s.trim()).filter(Boolean).map(s => `<span class="skill-tag">${s}</span>`).join('') || '<span class="skill-tag">None listed</span>'}
                </div>
            </section>
            
            <script>
                window.onload = function() {
                    window.print();
                    setTimeout(function() { window.close(); }, 500);
                };
            </script>
        </body>
        </html>
    `);
    printWindow.document.close();
    setStatus('Resume export print window opened');
}

// Navigation Handling and Smooth Scrolling
document.querySelectorAll('.main-nav a').forEach((link) => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        document.querySelectorAll('.main-nav a').forEach((l) => l.classList.remove('active'));
        link.classList.add('active');
        const targetId = link.getAttribute('href');
        const targetEl = document.querySelector(targetId);
        if (targetEl) {
            targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    });
});

document.querySelectorAll('.action-pill').forEach((pill) => {
    pill.addEventListener('click', () => {
        document.querySelectorAll('.action-pill').forEach((p) => p.classList.remove('active'));
        pill.classList.add('active');
        setStatus(`${pill.textContent} mode selected`);
    });
});

document.querySelectorAll('.template-tile').forEach((tile) => {
    tile.addEventListener('click', () => {
        document.querySelectorAll('.template-tile').forEach((t) => t.classList.remove('active'));
        tile.classList.add('active');
        syncTemplate(tile.dataset.template);
    });
});

document.querySelectorAll('.filter-btn').forEach((button) => {
    button.addEventListener('click', () => {
        document.querySelectorAll('.filter-btn').forEach((b) => b.classList.remove('active'));
        button.classList.add('active');
        applyFilter(button.dataset.filter);
    });
});

document.querySelectorAll('.chip').forEach((chip) => {
    chip.addEventListener('click', () => {
        const skillsInput = document.getElementById('skills');
        if (skillsInput) {
            const current = skillsInput.value.trim();
            const nextValue = current ? `${current}, ${chip.textContent}` : chip.textContent;
            skillsInput.value = nextValue;
            updateScoreUI();
            buildResumePreview();
            setStatus(`${chip.textContent} added to your skills`);
        }
    });
});

if (tailorBtn) {
    tailorBtn.addEventListener('click', () => {
        const analysis = analyzeATS();
        if (!analysis) return;
        const missing = analysis.missing.slice(0, 3);
        if (missing.length) {
            const skillsInput = document.getElementById('skills');
            if (skillsInput) {
                const current = skillsInput.value.trim();
                skillsInput.value = current ? `${current}, ${missing.join(', ')}` : missing.join(', ');
                buildResumePreview();
                updateScoreUI();
                analyzeATS();
                setStatus('Resume tailored with job-specific keywords');
            }
        } else {
            setStatus('Your resume already includes the best keywords');
        }
    });
}

if (checkKeywordsBtn) {
    checkKeywordsBtn.addEventListener('click', () => {
        const analysis = analyzeATS();
        if (!analysis) return;
        setStatus(`Found ${analysis.matched.length} matched keyword${analysis.matched.length === 1 ? '' : 's'}`);
    });
}

if (downloadBtn) {
    downloadBtn.addEventListener('click', () => downloadResume());
}

if (generateBtn) {
    generateBtn.addEventListener('click', () => {
        updateScoreUI();
        buildResumePreview();
        if (jobDescriptionInput && jobDescriptionInput.value.trim()) {
            analyzeATS();
        }
        setStatus('Resume analysis refreshed');
    });
}

if (generateResumeBtn) {
    generateResumeBtn.addEventListener('click', () => {
        buildResumePreview();
        updateScoreUI();
        setStatus('Resume generated successfully');
    });
}

if (toggleReportBtn) {
    toggleReportBtn.addEventListener('click', () => {
        if (atsReport) {
            atsReport.classList.toggle('hidden');
            const visible = !atsReport.classList.contains('hidden');
            toggleReportBtn.textContent = visible ? 'Hide ATS Report' : 'View ATS Report';
            setStatus(`ATS report ${visible ? 'shown' : 'hidden'}`);
        }
    });
}

if (saveDraftBtn) {
    saveDraftBtn.addEventListener('click', () => {
        const fullNameEl = document.getElementById('fullName');
        const jobRoleEl = document.getElementById('jobRole');
        const emailEl = document.getElementById('email');
        const summaryEl = document.getElementById('summary');
        const skillsEl = document.getElementById('skills');

        const draft = {
            fullName: fullNameEl ? fullNameEl.value : '',
            jobRole: jobRoleEl ? jobRoleEl.value : '',
            email: emailEl ? emailEl.value : '',
            summary: summaryEl ? summaryEl.value : '',
            skills: skillsEl ? skillsEl.value : '',
            jobDescription: jobDescriptionInput ? jobDescriptionInput.value : '',
        };
        localStorage.setItem('resumeDraft', JSON.stringify(draft));
        setStatus('Draft saved locally');
    });
}

document.querySelectorAll('input, textarea').forEach((field) => {
    field.addEventListener('input', () => {
        updateScoreUI();
        buildResumePreview();
    });
});

if (refreshInterviewBtn) {
    refreshInterviewBtn.addEventListener('click', refreshInterviewQuestions);
}

if (addJobBtn) {
    addJobBtn.addEventListener('click', addJobToTracker);
}

const savedDraft = localStorage.getItem('resumeDraft');
if (savedDraft) {
    const draft = JSON.parse(savedDraft);
    const fullNameEl = document.getElementById('fullName');
    const jobRoleEl = document.getElementById('jobRole');
    const emailEl = document.getElementById('email');
    const summaryEl = document.getElementById('summary');
    const skillsEl = document.getElementById('skills');

    if (fullNameEl) fullNameEl.value = draft.fullName || '';
    if (jobRoleEl) jobRoleEl.value = draft.jobRole || '';
    if (emailEl) emailEl.value = draft.email || '';
    if (summaryEl) summaryEl.value = draft.summary || '';
    if (skillsEl) skillsEl.value = draft.skills || '';
    if (draft.jobDescription && jobDescriptionInput) {
        jobDescriptionInput.value = draft.jobDescription;
    }
}

updateScoreUI();
buildResumePreview();
applyFilter('all');
