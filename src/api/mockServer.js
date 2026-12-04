const STORAGE_KEY = "career_compass_mock_db_v1";

const DEFAULT_DB = {
  users: [
    {
      id: 1,
      email: "seeker@careercompass.demo",
      fullName: "Abenezer Andualem",
      role: "JOB_SEEKER",
      phone: "+251 911 234 567",
      location: "Debre Berhan, Ethiopia",
      bio: "4th-year Software Engineering student building full-stack React & Spring Boot applications.",
      employerApproved: false,
      createdAt: "2026-01-10T09:00:00Z",
    },
    {
      id: 2,
      email: "employer@careercompass.demo",
      fullName: "Selamawit Bekele",
      companyName: "EthioCloud Systems",
      companyWebsite: "https://ethiocloud.example.com",
      role: "EMPLOYER",
      phone: "+251 911 888 999",
      location: "Addis Ababa, Ethiopia",
      bio: "Cloud & enterprise software engineering studio.",
      employerApproved: true,
      createdAt: "2026-01-05T10:30:00Z",
    },
    {
      id: 3,
      email: "pending@bluenilefintech.demo",
      fullName: "Dawit Tadesse",
      companyName: "BlueNile FinTech",
      companyWebsite: "https://bluenilefintech.example.com",
      role: "EMPLOYER",
      phone: "+251 922 333 444",
      location: "Addis Ababa, Ethiopia",
      bio: "Digital payments and banking infrastructure.",
      employerApproved: false,
      createdAt: "2026-02-01T14:15:00Z",
    },
    {
      id: 4,
      email: "admin@careercompass.demo",
      fullName: "System Administrator",
      role: "ADMIN",
      location: "Addis Ababa, Ethiopia",
      employerApproved: true,
      createdAt: "2026-01-01T08:00:00Z",
    },
  ],
  jobs: [
    {
      id: 101,
      employerId: 2,
      employerEmail: "employer@careercompass.demo",
      title: "Frontend React Developer",
      companyName: "EthioCloud Systems",
      company: "EthioCloud Systems",
      location: "Addis Ababa (Hybrid)",
      employmentType: "Full-Time",
      salary: "35,000 - 45,000 ETB",
      tags: "React, Tailwind CSS, REST API",
      description:
        "Build responsive, accessible user interfaces for enterprise cloud dashboards using React 19 and Tailwind CSS.",
      active: true,
      createdAt: "2026-02-10T09:00:00Z",
    },
    {
      id: 102,
      employerId: 2,
      employerEmail: "employer@careercompass.demo",
      title: "Spring Boot Backend Engineer",
      companyName: "EthioCloud Systems",
      company: "EthioCloud Systems",
      location: "Remote",
      employmentType: "Remote",
      salary: "45,000 - 60,000 ETB",
      tags: "Java, Spring Boot, PostgreSQL",
      description:
        "Design and maintain secure REST APIs, JWT authentication, and PostgreSQL data models.",
      active: true,
      createdAt: "2026-02-12T11:30:00Z",
    },
    {
      id: 103,
      employerId: 2,
      employerEmail: "employer@careercompass.demo",
      title: "Junior Software Engineering Intern",
      companyName: "Debre Berhan Digital",
      company: "Debre Berhan Digital",
      location: "Debre Berhan (On-site)",
      employmentType: "Internship",
      salary: "Paid Stipend",
      tags: "JavaScript, Git, SQL",
      description:
        "Join our engineering team for a 12-week mentorship program shipping real web applications.",
      active: true,
      createdAt: "2026-02-15T08:00:00Z",
    },
  ],
  applications: [
    {
      id: 1001,
      jobId: 101,
      jobTitle: "Frontend React Developer",
      companyName: "EthioCloud Systems",
      seekerId: 1,
      applicantName: "Abenezer Andualem",
      applicantEmail: "seeker@careercompass.demo",
      cvFileId: 501,
      status: "REVIEWED",
      createdAt: "2026-02-16T10:00:00Z",
    },
  ],
  cvFiles: [
    {
      id: 501,
      fileName: "Abenezer_Andualem_CV.pdf",
      title: "Software Engineer Resume",
      uploadedAt: "2026-02-01T10:00:00Z",
      fileSize: 184320,
    },
  ],
  cvTemplates: [
    {
      id: 701,
      name: "Modern Tech Minimal",
      description: "Clean single-column layout tailored for software engineers.",
      category: "Engineering",
      createdAt: "2026-01-15T10:00:00Z",
    },
    {
      id: 702,
      name: "Executive Classic",
      description: "Structured two-section resume for senior and management roles.",
      category: "Business",
      createdAt: "2026-01-20T10:00:00Z",
    },
  ],
  cvProfile: {
    fullName: "Abenezer Andualem",
    email: "seeker@careercompass.demo",
    phone: "+251 911 234 567",
    location: "Debre Berhan, Ethiopia",
    title: "Software Engineer",
    summary:
      "Software Engineering student focused on building intuitive, role-based full-stack web applications.",
    experiences: [
      {
        id: 1,
        company: "Debre Berhan University Projects",
        role: "Full-Stack Developer",
        duration: "2025 - Present",
        description: "Designed and built Career Compass using React, Spring Boot, and PostgreSQL.",
      },
    ],
    educations: [
      {
        id: 1,
        institution: "Debre Berhan University",
        degree: "B.Sc. in Software Engineering",
        year: "2022 - 2026",
      },
    ],
    skills: ["React", "Spring Boot", "PostgreSQL", "Tailwind CSS", "Git"],
    languages: ["Amharic", "English"],
    linkedin: "https://www.linkedin.com/in/abenezer-andualem",
    github: "https://github.com/abenezer404",
    website: "",
  },
};

function loadDb() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch {
    // ignore storage errors
  }
  const clone = JSON.parse(JSON.stringify(DEFAULT_DB));
  saveDb(clone);
  return clone;
}

function saveDb(db) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  } catch {
    // ignore storage errors
  }
}

function getCurrentAuthUser(db) {
  try {
    const authRaw = localStorage.getItem("auth");
    if (!authRaw) return null;
    const auth = JSON.parse(authRaw);
    return (
      db.users.find((u) => u.email === auth.email) || {
        id: 99,
        email: auth.email,
        role: auth.role,
        fullName: auth.email?.split("@")[0] || "Demo User",
        employerApproved: auth.role === "EMPLOYER" || auth.role === "ADMIN",
      }
    );
  } catch {
    return null;
  }
}

function parseBody(data) {
  if (!data) return {};
  if (typeof data === "string") {
    try {
      return JSON.parse(data);
    } catch {
      return {};
    }
  }
  return data;
}

function ok(config, data, status = 200) {
  return {
    data,
    status,
    statusText: "OK",
    headers: {},
    config,
  };
}

function fail(config, message, status = 400) {
  const err = new Error(message);
  err.response = {
    status,
    data: { message },
    headers: {},
    config,
  };
  return Promise.reject(err);
}

export async function handleMockRequest(config) {
  const db = loadDb();
  const method = (config.method || "get").toLowerCase();
  const rawUrl = config.url || "";
  const [path, queryString] = rawUrl.split("?");
  const query = new URLSearchParams(queryString || "");
  const body = parseBody(config.data);
  const currentUser = getCurrentAuthUser(db);

  // Small realistic delay so loading states look natural
  await new Promise((resolve) => setTimeout(resolve, 120));

  // --- AUTH ---
  if (path === "/api/auth/login" && method === "post") {
    const email = (body.email || "").trim().toLowerCase();
    const existing = db.users.find((u) => u.email.toLowerCase() === email);
    if (!existing) {
      return fail(config, "Invalid credentials. Try one of the Demo Login buttons below.", 401);
    }
    return ok(config, {
      token: `mock-jwt-${existing.role.toLowerCase()}-${Date.now()}`,
      role: existing.role,
      email: existing.email,
    });
  }

  if (path === "/api/auth/google" && method === "post") {
    const seeker = db.users.find((u) => u.role === "JOB_SEEKER") || db.users[0];
    return ok(config, {
      token: `mock-google-jwt-${Date.now()}`,
      role: seeker.role,
      email: seeker.email,
    });
  }

  if (path === "/api/auth/register" && method === "post") {
    const email = (body.email || "").trim().toLowerCase();
    if (!email) return fail(config, "Email is required", 400);
    if (db.users.some((u) => u.email.toLowerCase() === email)) {
      return fail(config, "Account already exists", 409);
    }
    const newUser = {
      id: Date.now(),
      email,
      fullName: body.fullName || email.split("@")[0],
      companyName: body.companyName || "",
      role: body.role || "JOB_SEEKER",
      employerApproved: body.role === "EMPLOYER" ? true : false,
      createdAt: new Date().toISOString(),
    };
    db.users.push(newUser);
    saveDb(db);
    return ok(config, newUser, 201);
  }

  if (path === "/api/auth/apply-employer" && method === "post") {
    if (currentUser) {
      db.users = db.users.map((u) =>
        u.email === currentUser.email ? { ...u, employerRequestPending: true } : u
      );
      saveDb(db);
    }
    return ok(config, { message: "Employer upgrade request submitted for admin review." });
  }

  // --- USERS ---
  if (path === "/api/users/me") {
    if (!currentUser) return fail(config, "Unauthorized", 401);
    if (method === "get") return ok(config, currentUser);
    if (method === "put") {
      db.users = db.users.map((u) =>
        u.email === currentUser.email ? { ...u, ...body } : u
      );
      saveDb(db);
      return ok(config, { ...currentUser, ...body });
    }
    if (method === "delete") {
      db.users = db.users.filter((u) => u.email !== currentUser.email);
      saveDb(db);
      return ok(config, { message: "Account deleted" });
    }
  }

  if (path === "/api/users" && method === "get") {
    return ok(config, db.users);
  }

  const userApproveMatch = path.match(/^\/api\/users\/(\d+)\/(approve|revoke)$/);
  if (userApproveMatch && method === "put") {
    const id = Number(userApproveMatch[1]);
    const approved = userApproveMatch[2] === "approve";
    db.users = db.users.map((u) =>
      u.id === id ? { ...u, employerApproved: approved } : u
    );
    saveDb(db);
    return ok(config, { id, employerApproved: approved });
  }

  const userIdMatch = path.match(/^\/api\/users\/(\d+)$/);
  if (userIdMatch) {
    const id = Number(userIdMatch[1]);
    if (method === "put") {
      db.users = db.users.map((u) => (u.id === id ? { ...u, ...body } : u));
      saveDb(db);
      return ok(config, db.users.find((u) => u.id === id));
    }
    if (method === "delete") {
      db.users = db.users.filter((u) => u.id !== id);
      saveDb(db);
      return ok(config, { message: "Deleted" });
    }
  }

  // --- JOBS ---
  if (path === "/api/jobs") {
    if (method === "get") return ok(config, db.jobs);
    if (method === "post") {
      const created = {
        id: Date.now(),
        employerId: currentUser?.id || 2,
        employerEmail: currentUser?.email || "employer@careercompass.demo",
        companyName: body.companyName || currentUser?.companyName || "EthioCloud Systems",
        company: body.companyName || currentUser?.companyName || "EthioCloud Systems",
        active: true,
        createdAt: new Date().toISOString(),
        ...body,
      };
      db.jobs.unshift(created);
      saveDb(db);
      return ok(config, created, 201);
    }
  }

  if (path === "/api/jobs/employer/me" && method === "get") {
    const mine = db.jobs.filter(
      (j) => !currentUser || j.employerEmail === currentUser.email || j.employerId === currentUser.id
    );
    return ok(config, mine.length ? mine : db.jobs);
  }

  const jobIdMatch = path.match(/^\/api\/jobs\/(\d+)$/);
  if (jobIdMatch) {
    const id = Number(jobIdMatch[1]);
    if (method === "get") {
      const found = db.jobs.find((j) => j.id === id);
      return found ? ok(config, found) : fail(config, "Job not found", 404);
    }
    if (method === "put") {
      db.jobs = db.jobs.map((j) => (j.id === id ? { ...j, ...body } : j));
      saveDb(db);
      return ok(config, db.jobs.find((j) => j.id === id));
    }
    if (method === "delete") {
      db.jobs = db.jobs.filter((j) => j.id !== id);
      saveDb(db);
      return ok(config, { message: "Job deleted" });
    }
  }

  // --- APPLICATIONS ---
  if (path === "/api/applications/me" && method === "get") {
    const mine = db.applications.filter(
      (a) => !currentUser || a.applicantEmail === currentUser.email
    );
    return ok(config, mine);
  }

  if (path === "/api/applications/employer" && method === "get") {
    return ok(config, db.applications);
  }

  if (path === "/api/applications/admin" && method === "get") {
    return ok(config, db.applications);
  }

  const appStatusMatch = path.match(/^\/api\/applications\/employer\/(\d+)\/status$/);
  if (appStatusMatch && method === "put") {
    const appId = Number(appStatusMatch[1]);
    const nextStatus = query.get("status") || body.status || "REVIEWED";
    db.applications = db.applications.map((a) =>
      a.id === appId ? { ...a, status: nextStatus } : a
    );
    saveDb(db);
    return ok(config, db.applications.find((a) => a.id === appId));
  }

  if ((path === "/api/applications/" || path === "/api/applications") && method === "post") {
    const job = db.jobs.find((j) => j.id === Number(body.jobId));
    const created = {
      id: Date.now(),
      jobId: Number(body.jobId),
      jobTitle: job?.title || "Position",
      companyName: job?.companyName || "Partner Company",
      seekerId: currentUser?.id || 1,
      applicantName: currentUser?.fullName || "Abenezer Andualem",
      applicantEmail: currentUser?.email || "seeker@careercompass.demo",
      cvFileId: body.cvFileId || db.cvFiles[0]?.id || null,
      status: "SUBMITTED",
      createdAt: new Date().toISOString(),
    };
    db.applications.unshift(created);
    saveDb(db);
    return ok(config, created, 201);
  }

  // --- DASHBOARD STATS ---
  if (path === "/api/dashboard/seeker" && method === "get") {
    return ok(config, {
      applications: db.applications.length,
      cvFiles: db.cvFiles.length,
      availableJobs: db.jobs.filter((j) => j.active).length,
    });
  }

  if (path === "/api/dashboard/employer" && method === "get") {
    return ok(config, {
      jobs: db.jobs.length,
      applications: db.applications.length,
      interviews: db.applications.filter((a) => a.status === "APPROVED").length,
      hires: db.applications.filter((a) => a.status === "ACCEPTED").length,
    });
  }

  if (path === "/api/dashboard/admin" && method === "get") {
    return ok(config, {
      users: db.users.length,
      jobs: db.jobs.length,
      applications: db.applications.length,
    });
  }

  // --- CV BUILDER & FILES ---
  if (path === "/api/cv/builder/me") {
    if (method === "get") {
      return ok(config, { profile: db.cvProfile });
    }
    if (method === "post" || method === "put") {
      db.cvProfile = { ...db.cvProfile, ...body };
      saveDb(db);
      return ok(config, { profile: db.cvProfile });
    }
  }

  if (path === "/api/cv/file" && method === "get") {
    return ok(config, db.cvFiles);
  }

  if (path === "/api/cv/file/upload" && method === "post") {
    const newFile = {
      id: Date.now(),
      fileName: "Uploaded_Resume.pdf",
      title: "Uploaded Resume",
      uploadedAt: new Date().toISOString(),
      fileSize: 120400,
    };
    db.cvFiles.unshift(newFile);
    saveDb(db);
    return ok(config, newFile, 201);
  }

  const cvFileMatch = path.match(/^\/api\/cv\/file\/(\d+)$/);
  if (cvFileMatch) {
    const id = Number(cvFileMatch[1]);
    if (method === "get") {
      return ok(config, db.cvFiles.find((f) => f.id === id) || db.cvFiles[0]);
    }
    if (method === "delete") {
      db.cvFiles = db.cvFiles.filter((f) => f.id !== id);
      saveDb(db);
      return ok(config, { message: "Deleted" });
    }
  }

  if (path === "/api/cv/templates" || path === "/cv/templates") {
    if (method === "get") return ok(config, db.cvTemplates);
    if (method === "post") {
      const created = {
        id: Date.now(),
        name: body.name || "Custom Template",
        description: body.description || "Uploaded CV template",
        category: body.category || "General",
        createdAt: new Date().toISOString(),
      };
      db.cvTemplates.unshift(created);
      saveDb(db);
      return ok(config, created, 201);
    }
  }

  const templateMatch = path.match(/^\/(?:api\/)?cv\/templates\/(\d+)(\/download)?$/);
  if (templateMatch) {
    const id = Number(templateMatch[1]);
    if (templateMatch[2] === "/download") {
      const blob = new Blob(["Career Compass Mock CV Template PDF"], { type: "application/pdf" });
      return ok(config, blob);
    }
    if (method === "delete") {
      db.cvTemplates = db.cvTemplates.filter((t) => t.id !== id);
      saveDb(db);
      return ok(config, { message: "Template deleted" });
    }
  }

  return ok(config, {});
}
