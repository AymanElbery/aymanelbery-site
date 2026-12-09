import re, json, html as H, subprocess
SRC='/tmp/site/index.html'
h=open(SRC,encoding='utf-8').read()

# ---- add ids to jobs and achievements
n=[0]
def jobid(m):
    n[0]+=1; return m.group(0).replace('<div class="job','<div id="exp-%d" class="job'%n[0],1)
h=re.sub(r'<div class="job[^"]*">',jobid,h)
m_=[0]
def achid(m):
    m_[0]+=1; return m.group(0).replace('<article class="ach"','<article id="ach-%d" class="ach"'%m_[0],1)
h=re.sub(r'<article class="ach"[^>]*>',achid,h)

def text(frag,l):
    frag=re.sub(r'<svg.*?</svg>','',frag,flags=re.S)
    frag=re.sub(r'<button.*?</button>','',frag,flags=re.S)
    frag=re.sub(r'<span[^>]*data-ar="([^"]*)"[^>]*data-en="([^"]*)"[^>]*>.*?</span>',lambda m:H.unescape(m.group(1 if l=='ar' else 2)),frag,flags=re.S)
    frag=re.sub(r'</(li|h3|div|p|h2|small)>','\n',frag)
    frag=re.sub(r'<span class="tag">','',frag); frag=re.sub(r'</span>',', ',frag)
    frag=re.sub(r'<[^>]+>',' ',frag)
    frag=H.unescape(frag)
    lines=[re.sub(r'\s+',' ',x).strip(' ,') for x in frag.split('\n')]
    return '\n'.join(x for x in lines if x)

def sec(id_):
    a=h.index('<section id="%s"'%id_); b=h.index('</section>',a); return h[a:b]
chunks=[]
def add(id_,href,label_en,label_ar,en,ar=None):
    chunks.append(dict(id=id_,href=href,le=label_en,la=label_ar,en=en,ar=ar if ar is not None else en))

hero=re.search(r'<header class="hero">.*?</header>',h,flags=re.S).group(0)
hero_en=text(hero,'en'); hero_ar=text(hero,'ar')
cv_head="Ayman Elbery. Senior Full-Stack Engineer / Technical Team Leader / Software Engineer. Nationality: Egyptian. Work status: transferable Iqama (Saudi Arabia). Based in Riyadh, Saudi Arabia."
cv_summary=("Senior Full-Stack Software Engineer with 10+ years of experience designing and delivering scalable, enterprise-grade applications and digital platforms. Expert in Angular, NestJS, Node.js, Laravel, TypeScript, and microservices. Strong experience in enterprise authentication and SSO using Keycloak, including secure BFF and OAuth/OIDC architectures. Skilled in RESTful APIs, event-driven systems, RabbitMQ, Redis, Docker, Linux, and SQL/NoSQL databases. Experienced in complex enterprise and government integrations, high-availability deployments, and restricted/offline environments. Hands-on experience building AI-powered platforms using LLMs and RAG architectures. Proven ability to modernize legacy systems, establish engineering standards, and solve complex production challenges. Combines hands-on development with software architecture, technical leadership, mentoring, and focus on security, scalability, performance and maintainability.")
add('overview','#top','Overview','نظرة عامة',hero_en+'\n'+cv_head+'\n'+cv_summary,hero_ar+'\n'+cv_head+'\n'+cv_summary)
for i,a in enumerate(re.findall(r'<article id="ach-\d+".*?</article>',sec('achievements')+'</article>',flags=re.S),1):
    t=text(a,'en'); ta=text(a,'ar')
    title=t.split('\n')[1] if t.split('\n')[0].isdigit() else t.split('\n')[0]
    titlea=ta.split('\n')[1] if ta.split('\n')[0].isdigit() else ta.split('\n')[0]
    add('ach-%d'%i,'#ach-%d'%i,'Achievement: '+title,'إنجاز: '+titlea,'Achievement. '+t,'إنجاز. '+ta)
jobs=re.findall(r'<div id="exp-\d+" class="job.*?(?=<div id="exp-\d+" class="job|$)',sec('experience'),flags=re.S)
for i,j in enumerate(jobs,1):
    t=text(j,'en'); ta=text(j,'ar')
    org=re.search(r'class="org">(.*?)</div>',j,flags=re.S).group(1)
    oe=text(org,'en'); oa=text(org,'ar')
    add('exp-%d'%i,'#exp-%d'%i,'Experience: '+oe,'الخبرة: '+oa,'Work experience. '+t,'خبرة عملية. '+ta)
# skills: site cards + CV detail
add('skills','#skills','Skills','المهارات',text(sec('skills'),'en'),text(sec('skills'),'ar'))
add('cv-skills','Ayman_Elbery_CV.pdf','CV (PDF): full skills list','السيرة الذاتية PDF: المهارات',
"""Skills (from CV). Frontend: Angular (v9-v20), TypeScript, JavaScript, RxJS, NgRx, Angular Material, Tailwind CSS, HTML5, CSS3, Responsive Design, Bootstrap. Backend & APIs: NestJS, Node.js, Laravel, PHP, Express.js, Phalcon, RESTful APIs, SOAP, Microservices, BFF Architecture. Identity & Security: Keycloak, SSO, OAuth 2.0, OpenID Connect (OIDC), PKCE, JWT, Oracle IDM. Databases & Caching: Oracle, SQL Server, PostgreSQL, MySQL, MongoDB, Redis, TypeORM. Messaging & Real-Time: RabbitMQ, WebSockets, Event-Driven Architecture, Asynchronous Processing. Maps & Geospatial: Tile38, Leaflet, Geofencing, GPS Tracking, Location-Based Services, Geospatial Queries. AI & LLM: RAG Architecture, LLM Integration, Vector Databases, Qdrant, AI-Powered Document Search, Prompt Engineering. DevOps & Infrastructure: Docker, Docker Compose, Linux, Red Hat Enterprise Linux, Apache HTTPD, Nginx, Load Balancing, Systemd, Offline/Air-Gapped Deployments. Enterprise Integration: Software AG webMethods, REST/SOAP Integrations, Nafath, Yakeen, NIC Government & Third-Party APIs, SMS and payment gateways. Architecture & Engineering: Clean Architecture, SOLID Principles, Design Patterns, System Design, API Design, High Availability, Scalability, Performance Optimization. Tools: Git, GitHub, GitLab, VS Code, Postman, Swagger/OpenAPI, Jira, npm, Composer, Azure.""")
add('education','#education','Education and certificates','التعليم والشهادات',text(sec('education'),'en')+"\nCV: Bachelor's Degree in Computer Science, Faculty of Computers & Information, Benha University, Egypt. Graduation year 2016, overall grade Good. Certifications: AWS Technical Essentials (AWS); Docker & Kubernetes: The Practical Guide (Udemy). Languages: Arabic (native), English (professional working proficiency).",text(sec('education'),'ar')+"\nCV: Bachelor's Degree in Computer Science, Faculty of Computers & Information, Benha University, Egypt. Graduation 2016, grade Good. Certifications: AWS Technical Essentials; Docker & Kubernetes: The Practical Guide (Udemy). Languages: Arabic (native), English (professional working proficiency).")
add('contact','#contact','Contact','تواصل',"Contact. Email: ayman.bery@gmail.com. LinkedIn: https://www.linkedin.com/in/aymanelbery/. GitHub: https://github.com/AymanElbery/. Phone: +966 56 427 7376 (Saudi Arabia), +20 115 042 6424 (Egypt). CV downloads: Ayman_Elbery_CV.pdf and Ayman_Elbery_CV.docx.")
add('cv','Ayman_Elbery_CV.pdf','CV (PDF)','السيرة الذاتية PDF',"The full CV is available as PDF and Word on the site. Employment history: SAMI 05/2023-Present (Riyadh); Saudi Electronic University 11/2019-05/2023 (Riyadh); Buseet 01/2019-11/2019 (Cairo); Afaqy 12/2017-01/2019 (Cairo); Speakol 01/2016-08/2016 (Cairo).")
json.dump(chunks,open('kb.json','w',encoding='utf-8'),ensure_ascii=False,indent=1)

# ---- widget
css=open('widget.css').read(); body=open('widget.html').read(); js=open('widget.js').read()
h=h.replace('</style>\n<script>\n(function(){\nvar d=document.documentElement,KEY',css+'\n</style>\n<script>\n(function(){\nvar d=document.documentElement,KEY',1)
assert css in h
h=h.replace('</body></html>',body+'\n<script>\n'+js+'\n</script>\n</body></html>')
open('index.html','w',encoding='utf-8').write(h)

# ---- worker
w=open('worker.tpl.js').read().replace('__KB__',json.dumps(chunks,ensure_ascii=False))
open('_worker.js','w',encoding='utf-8').write(w)
open('_routes.json','w').write('{"version":1,"include":["/api/*"],"exclude":[]}\n')
print(len(chunks),'chunks',n[0],'jobs',m_[0],'ach')
