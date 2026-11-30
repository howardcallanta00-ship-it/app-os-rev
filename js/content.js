/* Lessons for Modules 1 to 6, written for someone starting from zero.
   Elements with data-demo="..." are filled in live by app.js using solvers.js. */
(function () {
  const box = (cls, title, body) => `<div class="callout ${cls}"><span class="ct">${title}</span>${body}</div>`;
  const an = (b) => box('analogy', 'Think of it like this', b);
  const tip = (b) => box('tip', 'Exam tip', b);
  const trap = (b) => box('trap', 'Exam trap', b);
  const memo = (b) => box('memo', 'Memory trick', b);
  const fix = (b) => box('fix', 'Note: the module slide has a typo', b);
  const tbl = (head, rows) => `<div class="table-wrap"><table><thead><tr>${head.map((h) => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  const demo = (id) => `<div class="demo" data-demo="${id}"></div>`;
  const go = (href, label) => `<p><a class="btn primary" href="${href}">${label}</a></p>`;

  window.MODULES = [
    /* ===================================================== MODULE 1 */
    {
      id: 1,
      title: 'Introduction to Operating System',
      short: 'Intro to OS',
      kind: 'Memorize',
      weight: 'Medium',
      mins: 40,
      blurb: 'What an OS is, what it does, the kinds of OS, interrupts, processors and computing environments.',
      sections: [
        {
          id: 'what', h: 'Start here: what is an operating system?',
          html: `
<p>An <b>Operating System (OS)</b> is system software that sits <b>between you (the user) and the computer hardware</b>. It controls the running of every program. Without an OS you could not use a computer or a phone at all.</p>
${an('<p>Imagine a restaurant. The <b>kitchen</b> is the hardware (it does the real work). The <b>customers</b> are the users. The <b>menu items</b> are the application programs. The <b>restaurant manager</b> is the OS: it takes orders, decides who gets served first, shares the stoves fairly, and keeps people out of the kitchen.</p>')}
<h3>The 3 goals of an OS</h3>
<ol>
<li><b>Execute user programs</b> and make solving user problems easier.</li>
<li>Make the computer system <b>convenient</b> to use.</li>
<li>Use the computer hardware in an <b>efficient</b> manner.</li>
</ol>
${memo('<p>Goals = <b>"Run it, make it Easy, make it Efficient."</b></p>')}`
        },
        {
          id: 'components', h: 'The 4 components of a computer system',
          html: `
<p>A computer system can be pictured as 4 layers, from the person at the top down to the machine at the bottom.</p>
<svg class="diagram" viewBox="0 0 520 250" role="img" aria-label="Four layers: users, application programs, operating system, hardware">
  <rect class="box" x="60" y="10" width="400" height="44" rx="10"/><text x="260" y="38" text-anchor="middle" font-weight="700">Users (people, other computers)</text>
  <rect class="box" x="60" y="68" width="400" height="44" rx="10"/><text x="260" y="96" text-anchor="middle" font-weight="700">Application programs (Word, games…)</text>
  <rect class="box-a" x="60" y="126" width="400" height="44" rx="10"/><text x="260" y="154" text-anchor="middle" font-weight="700">Operating System</text>
  <rect class="box" x="60" y="184" width="400" height="44" rx="10"/><text x="260" y="212" text-anchor="middle" font-weight="700">Hardware (CPU, memory, I/O devices)</text>
</svg>
${tbl(['Component', 'What it is'], [
            ['<b>Computer hardware</b>', 'CPU, memory and I/O devices. Provides the basic computing resources.'],
            ['<b>Application programs</b>', 'Solve the users\' computing problems: word processors, games, business programs.'],
            ['<b>Users</b>', 'People (or machines) using the computer or network service to solve problems.'],
            ['<b>Operating system</b>', 'Controls and coordinates the use of the hardware among the various programs for the various users.']
          ])}`
        },
        {
          id: 'services', h: 'The 9 services an OS provides',
          html: `
<p>"Services" are the jobs an OS does for you and your programs. Expect an enumeration question on these.</p>
${tbl(['#', 'Service', 'In plain words'], [
            ['1', '<b>User Interface (UI)</b>', 'The part you use to give and receive information. Types: <b>Command Line Interface</b> (typing commands), <b>Batch-based interface</b> (commands put in a file and run together), <b>Graphical User Interface</b> (windows, icons, mouse).'],
            ['2', '<b>Program Execution</b>', 'Loads a program into memory and runs it.'],
            ['3', '<b>File system manipulation</b>', 'Read, write, create, delete, search and list files and directories.'],
            ['4', '<b>Input / Output Operations</b>', 'Reads and writes data to I/O devices (disks, printers, keyboards…) for programs.'],
            ['5', '<b>Communication</b>', 'Lets processes exchange information, on the same computer or across computers.'],
            ['6', '<b>Resource Allocation</b>', 'Shares CPU time, memory, file storage and I/O devices among programs and users.'],
            ['7', '<b>Error Detection</b>', 'Notices errors in the CPU, memory, I/O or a user program and takes action.'],
            ['8', '<b>(Job) Accounting</b>', 'Keeps track of the time and resources each user or task used.'],
            ['9', '<b>Security and Protection</b>', '<b>Protection</b> = controlling which processes/users may access which resources. <b>Security</b> = defending the system from internal and external attacks (DoS, worms, viruses, identity theft).']
          ])}
${memo('<p>First letters <b>U-P-F-I-C-R-E-A-S</b>: "<b>U</b>ncle <b>P</b>edro <b>F</b>ixes <b>I</b>ce <b>C</b>ream; <b>R</b>ita <b>E</b>ats <b>A</b>ll <b>S</b>coops."</p>')}
${trap('<p><b>Protection vs Security.</b> Protection is about <i>access control inside</i> the system (who may use what). Security is about <i>defending against attacks</i> (from inside or outside).</p>')}`
        },
        {
          id: 'kernel', h: 'Kernel and bootloader',
          html: `
${tbl(['Term', 'Meaning'], [
            ['<b>Kernel</b>', 'The <b>central part of the OS</b>. It manages system resources, is <b>always resident in memory</b>, acts as the bridge between applications and hardware, and is the <b>first program loaded after the bootloader</b>.'],
            ['<b>Bootloader</b>', 'A program that loads and starts the boot-time tasks and processes of an OS. It <b>places the OS into memory</b>.']
          ])}
${an('<p>When you switch on a computer: the <b>bootloader</b> is the alarm clock that wakes everyone up, and the <b>kernel</b> is the manager who arrives first and stays all day.</p>')}`
        },
        {
          id: 'types', h: 'The 6 types of operating system',
          html: `
${tbl(['Type', 'Key idea (how to recognise it)', 'Examples'], [
            ['<b>Batch OS</b>', 'User <b>never interacts directly</b> with the computer. Jobs are prepared offline (e.g. punch cards), handed to an <b>operator</b>, who groups jobs with similar needs into <b>batches</b>.', 'Early mainframes'],
            ['<b>Time-sharing OS</b> (multitasking)', 'CPU switches between jobs <b>so often</b> that every user can interact while the job runs. <b>Response time &lt; 1 second</b>. Uses CPU scheduling; uses swapping if processes don\'t fit in memory.', 'Unix, Linux, Multics, Windows'],
            ['<b>Distributed OS</b>', '<b>Multiple processors</b> that communicate through lines (high-speed buses, phone lines). Called <b>loosely coupled</b>. Processors are called sites, nodes, computers.', 'Telecom networks, WWW, Cloud computing'],
            ['<b>Network OS (NOS)</b>', 'Runs on a <b>server</b>; manages data, users, groups, security, applications. Main purpose: <b>shared file and printer access</b> over a network (LAN).', 'Windows Server 2003/2008, UNIX, Linux, Mac OS X Server, Novell NetWare, BSD/OS'],
            ['<b>Real-time OS (RTOS)</b>', 'Processes data <b>as it comes in</b>, with almost no delay. Used when time limits are <b>very strict</b>.', 'Missile systems, air traffic control, robots. LynxOS, OSE, QNX, RTLinux, VxWorks, Windows CE'],
            ['<b>Handheld (Mobile) OS</b>', 'Built for mobile devices: smartphones, PDAs, tablets, wearables.', 'Android, Symbian, iOS, BlackBerry OS, Windows Mobile']
          ])}
${memo('<p>"<b>B</b>ig <b>T</b>urtles <b>D</b>on\'t <b>N</b>eed <b>R</b>eal <b>H</b>ats": Batch, Time-sharing, Distributed, Network, Real-time, Handheld.</p>')}
${trap('<p><b>Distributed systems are LOOSELY coupled</b> (separate computers talking over lines). <b>Multiprocessor systems are TIGHTLY coupled</b> (CPUs in one computer sharing memory). Questions love to swap these.</p>')}
${trap('<p>Windows CE is a <b>real-time</b> OS in the module\'s list, while Windows Mobile is a <b>handheld</b> OS.</p>')}`
        },
        {
          id: 'interrupts', h: 'How a computer works inside, and interrupts',
          html: `
<h3>Computer-system operation</h3>
<ul>
<li>One or more CPUs and <b>device controllers</b> connect through a <b>common bus</b> to shared memory.</li>
<li>CPUs and devices run <b>at the same time</b> (concurrently), competing for memory cycles.</li>
<li>Each device controller is in charge of <b>one type of device</b> and has its own <b>local buffer</b>.</li>
<li>The CPU moves data between main memory and those local buffers. I/O goes from the device to the controller's local buffer.</li>
<li>When a controller finishes, it tells the CPU by causing an <b>interrupt</b>.</li>
</ul>
<h3>Interrupts</h3>
<p>An <b>interrupt</b> is a signal from hardware or software saying "something needs attention right now". The CPU pauses what it is doing, handles the urgent thing, then goes back to its previous task. <b>An operating system is interrupt-driven.</b></p>
${an('<p>You are studying (the CPU running a program). Your phone rings (an interrupt). You put a bookmark in your book (save the state), answer the call (handle it), then continue reading from the bookmark.</p>')}
${tbl(['', 'Hardware interrupt', 'Software interrupt (a.k.a. <b>trap</b>)'], [
            ['Caused by', 'An action of a <b>hardware device</b>', '<b>Illegal or erroneous</b> use of an instruction or data, or a program <b>asking the OS for a service</b>, or a program terminating'],
            ['Examples', 'Pressing a key, moving the mouse', 'Stack overflow, division by zero, invalid opcode']
          ])}
<h3>Interrupt handling</h3>
<ol class="steps">
<li>The OS <b>saves the CPU state</b>: it stores the registers and the program counter.</li>
<li>It determines <b>which type of interrupt</b> happened, using either:
<ul><li><b>Polling</b>: the OS asks each device in turn "do you have a request?"</li>
<li><b>Vectored interrupt system</b>: the device itself sends the interrupt to the OS (it identifies itself).</li></ul></li>
<li><b>Separate segments of code</b> decide what action to take for each interrupt type.</li>
</ol>
${an('<p><b>Polling</b> = a teacher asking every student one by one "any questions?". <b>Vectored</b> = students raise their hands themselves.</p>')}
<h3>Dual-mode operation</h3>
<p>The OS protects itself by running in two modes. A <b>mode bit</b>, provided by hardware, tells which mode is active.</p>
${tbl(['Mode', 'Mode bit', 'Who runs here'], [
            ['<b>Kernel mode</b>', '<b>0</b>', 'The OS. Can run <b>privileged instructions</b>.'],
            ['<b>User mode</b>', '<b>1</b>', 'User programs. Privileged instructions are not allowed.']
          ])}
<p>A <b>system call</b> is how a program asks the OS kernel for something. It switches the mode to kernel; returning from the call resets it to user.</p>
${memo('<p><b>K</b>ernel = <b>0</b> ("the kernel is the zero-point, the core"). <b>U</b>ser = <b>1</b>.</p>')}`
        },
        {
          id: 'arch', h: 'Computer architectures: single, multi-processor, multicore, clusters',
          html: `
${tbl(['Architecture', 'Description'], [
            ['<b>Single-processor system</b>', 'One main CPU that runs a general-purpose instruction set, including user processes. (Most systems also have special-purpose processors.)'],
            ['<b>Multiprocessor system</b>', 'Also called <b>parallel system</b>, <b>tightly-coupled system</b> or multicore. Two or more CPUs. First in servers, now in phones and tablets.'],
            ['<b>Multicore</b>', 'Multiple computing <b>cores on a single chip</b>. More efficient than multiple single-core chips. In a dual-core chip each core has its <b>own register set and own local cache</b>.'],
            ['<b>Clustered system</b>', 'Like multiprocessor, but <b>multiple whole systems</b> working together, usually sharing storage through a <b>storage-area network (SAN)</b>. Gives <b>high availability</b> (survives failures). Some are for <b>high-performance computing (HPC)</b>.']
          ])}
<h3>3 advantages of multiprocessor systems</h3>
<ol>
<li><b>Increased throughput</b>: more processors, more work done in less time.</li>
<li><b>Economy of scale</b>: costs less than many single-processor systems because they share peripherals, storage and power supplies.</li>
<li><b>Increased reliability</b>: if one processor fails, another picks up its task (<b>graceful degradation</b> or <b>fault tolerance</b>).</li>
</ol>
${memo('<p>"<b>T-E-R</b>": Throughput, Economy, Reliability.</p>')}
<h3>Asymmetric vs symmetric</h3>
${tbl(['', 'Asymmetric', 'Symmetric'], [
            ['<b>Multiprocessing</b>', 'Each processor has a <b>specific task</b>. A <b>boss</b> processor controls the others (<b>boss-worker</b> relationship).', 'Each processor does <b>all tasks</b>. All are <b>peers</b>, no boss. <b>Most commonly used</b> (SMP).'],
            ['<b>Clustering</b>', 'One machine is in <b>hot-standby</b> mode (waits, takes over if the other fails).', '<b>Multiple nodes run applications</b> and <b>monitor each other</b>.']
          ])}
<p>The difference between symmetric and asymmetric can come from either hardware or software.</p>`
        },
        {
          id: 'env', h: 'Computing environments',
          html: `
${tbl(['Environment', 'What to remember'], [
            ['<b>Traditional computing</b>', 'Office PCs on a network, terminals attached to mainframes. Now portals give remote access. Home networks went from single system to modems to firewalled networks.'],
            ['<b>Mobile computing</b>', 'Computing on handheld smartphones and tablets.'],
            ['<b>Distributed system</b>', 'Physically separate, possibly different (heterogeneous) computers networked together to give users access to shared resources.'],
            ['<b>Client-server</b>', 'Servers answer requests from clients. <b>Compute-server</b>: client requests a service (e.g. a database). <b>File-server</b>: clients store and retrieve files.'],
            ['<b>Peer-to-peer (P2P)</b>', 'No difference between clients and servers: every node is a <b>peer</b> and can be client, server, or both. A node joins by registering with a central lookup service or by broadcasting (discovery protocol). Examples: <b>Napster, BitTorrent</b>.'],
            ['<b>Virtualization</b>', 'Lets an OS run <b>as an application inside another OS</b> (e.g. a virtual machine in Oracle VirtualBox). Related: <b>emulation</b>, used when the source CPU type is <b>different</b> from the target CPU type.'],
            ['<b>Cloud computing</b>', 'Delivers computing, storage and applications <b>as a service across a network</b>. A logical extension of virtualization.']
          ])}
<h3>Cloud types and service models</h3>
${tbl(['Cloud type', 'Meaning'], [
            ['<b>Public</b>', 'Available to anyone via the Internet.'],
            ['<b>Private</b>', 'Run by a company for its own use.'],
            ['<b>Hybrid</b>', 'Includes both public and private parts.']
          ])}
${tbl(['Service model', 'You get…', 'Everyday example'], [
            ['<b>SaaS</b> (Software as a Service)', 'Ready-to-use <b>applications</b> over the Internet', 'Gmail, Google Docs'],
            ['<b>PaaS</b> (Platform as a Service)', 'A <b>software stack</b> ready for building/running your app', 'A hosting platform where you just upload code'],
            ['<b>IaaS</b> (Infrastructure as a Service)', '<b>Servers or storage</b> over the Internet', 'Renting a virtual server']
          ])}
${an('<p>Pizza: <b>IaaS</b> = you rent the kitchen. <b>PaaS</b> = kitchen plus ingredients, you cook. <b>SaaS</b> = the pizza is delivered ready to eat.</p>')}
<h3>Open-source operating systems</h3>
<p>Released under a license that lets others <b>study, change and distribute</b> the software. They go against copy protection and <b>Digital Rights Management (DRM)</b>. Started by the <b>Free Software Foundation (FSF)</b>, which uses the "copyleft" <b>GNU Public License (GPL)</b>. Examples: <b>GNU/Linux</b> (GNU = "GNU's Not Unix"), <b>BSD UNIX</b> (the core of Mac OS X), <b>Sun Solaris</b>.</p>`
        }
      ],
      summary: [
        'OS = interface between user and hardware; 3 goals: execute programs, convenient, efficient.',
        '4 components: hardware, OS, application programs, users.',
        '9 services: UI, program execution, file system, I/O, communication, resource allocation, error detection, accounting, security & protection.',
        'Kernel = core, always in memory, loaded first after the bootloader.',
        '6 OS types: batch, time-sharing (<1 s response), distributed (loosely coupled), network (servers, file/printer sharing), real-time (strict timing), handheld.',
        'Interrupts: hardware (keyboard, mouse) vs software/trap (divide by zero). Polling vs vectored.',
        'Mode bit: kernel = 0, user = 1. System call switches to kernel mode.',
        'Multiprocessor advantages: throughput, economy of scale, reliability. Asymmetric = boss-worker; symmetric = peers.',
        'Cloud: public/private/hybrid; SaaS (apps), PaaS (platform), IaaS (servers/storage).'
      ]
    },

    /* ===================================================== MODULE 2 */
    {
      id: 2,
      title: 'Process Management',
      short: 'Processes & CPU scheduling',
      kind: 'Memorize + Solve',
      weight: 'High',
      mins: 90,
      blurb: 'Processes, their states and PCB, schedulers, and solving FCFS, SJF, Priority, SRTF and Round Robin problems.',
      sections: [
        {
          id: 'process', h: 'Start here: program vs process',
          html: `
<p>A <b>program</b> is a file sitting on the disk: a <b>passive</b> thing. A <b>process</b> is a <b>program in execution</b>: an <b>active</b> thing. A program by itself is not a process.</p>
${an('<p>A <b>recipe</b> in a cookbook is a program. <b>Cooking</b> the recipe is a process. Two people cooking the same recipe are two separate processes, even though it is one recipe.</p>')}
<ul>
<li>A system has <b>OS processes</b> (run system code) and <b>user processes</b> (run user code).</li>
<li>All processes can run <b>concurrently</b>, with the CPU switching between them (time sharing).</li>
</ul>
<h3>CPU burst and I/O burst</h3>
<p>A process alternates between using the CPU (<b>CPU burst</b>) and waiting for input/output (<b>I/O burst</b>). It always <b>starts with a CPU burst</b>, and the last CPU burst ends with a system request to terminate.</p>
${tip('<p>In scheduling problems, "<b>burst time</b>" means how long the process needs the CPU.</p>')}`
        },
        {
          id: 'layout', h: 'A process inside memory: stack, heap, data, text',
          html: `
<svg class="diagram" viewBox="0 0 420 250" role="img" aria-label="Process memory layout: stack at top, heap, data, text at bottom">
  <rect class="box-a" x="110" y="10" width="200" height="50" rx="6"/><text x="210" y="40" text-anchor="middle" font-weight="700">Stack</text>
  <rect class="box" x="110" y="60" width="200" height="50" rx="0"/><text x="210" y="90" text-anchor="middle" class="lbl">↓ grows / grows ↑</text>
  <rect class="box-a" x="110" y="110" width="200" height="45" rx="6"/><text x="210" y="138" text-anchor="middle" font-weight="700">Heap</text>
  <rect class="box-a" x="110" y="155" width="200" height="40" rx="6"/><text x="210" y="180" text-anchor="middle" font-weight="700">Data</text>
  <rect class="box-a" x="110" y="195" width="200" height="45" rx="6"/><text x="210" y="222" text-anchor="middle" font-weight="700">Text</text>
  <text x="320" y="20" class="lbl">max</text><text x="320" y="240" class="lbl">0</text>
</svg>
${tbl(['Section', 'Holds'], [
            ['<b>Stack</b>', 'Temporary data: function/method <b>parameters, return addresses, local variables</b>.'],
            ['<b>Heap</b>', 'Memory <b>dynamically allocated</b> to the process while it runs.'],
            ['<b>Text</b>', 'The program code, and the current activity: the value of the <b>Program Counter</b> and the processor registers.'],
            ['<b>Data</b>', '<b>Global and static</b> variables.']
          ])}
${memo('<p><b>S</b>tack = <b>S</b>hort-lived (locals, parameters). <b>H</b>eap = <b>H</b>ere-when-needed (dynamic). <b>D</b>ata = <b>D</b>on\'t-change-scope (global/static). <b>T</b>ext = <b>T</b>he code.</p>')}`
        },
        {
          id: 'states', h: 'The 5 process states',
          html: `
${tbl(['State', 'Meaning'], [
            ['<b>New</b>', 'The process is being created.'],
            ['<b>Ready</b>', 'Waiting for the OS to give it the CPU.'],
            ['<b>Running</b>', 'The CPU is executing its instructions.'],
            ['<b>Waiting</b>', 'Waiting for some event (e.g. I/O to finish).'],
            ['<b>Terminated</b>', 'Finished execution.']
          ])}
<svg class="diagram" viewBox="0 0 640 300" role="img" aria-label="Process state diagram">
  <defs><marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="currentColor" style="color:var(--muted)"/></marker></defs>
  <rect class="box-a" x="20" y="30" width="110" height="44" rx="22"/><text x="75" y="57" text-anchor="middle" font-weight="700">New</text>
  <rect class="box-a" x="510" y="30" width="110" height="44" rx="22"/><text x="565" y="57" text-anchor="middle" font-weight="700">Terminated</text>
  <rect class="box-a" x="140" y="140" width="110" height="44" rx="22"/><text x="195" y="167" text-anchor="middle" font-weight="700">Ready</text>
  <rect class="box-a" x="390" y="140" width="110" height="44" rx="22"/><text x="445" y="167" text-anchor="middle" font-weight="700">Running</text>
  <rect class="box-a" x="265" y="240" width="110" height="44" rx="22"/><text x="320" y="267" text-anchor="middle" font-weight="700">Waiting</text>
  <path class="line" d="M100,74 L170,140" marker-end="url(#ar)"/><text x="80" y="115" class="lbl">admitted</text>
  <path class="line" d="M470,140 L540,74" marker-end="url(#ar)"/><text x="520" y="115" class="lbl">exit</text>
  <path class="line" d="M250,152 L390,152" marker-end="url(#ar)"/><text x="262" y="144" class="lbl">scheduler dispatch</text>
  <path class="line" d="M390,175 L250,175" marker-end="url(#ar)"/><text x="290" y="195" class="lbl">interrupt</text>
  <path class="line" d="M445,184 L370,245" marker-end="url(#ar)"/><text x="420" y="230" class="lbl">I/O or event wait</text>
  <path class="line" d="M270,245 L195,184" marker-end="url(#ar)"/><text x="100" y="230" class="lbl">I/O or event completion</text>
</svg>
${trap('<p>A <b>waiting</b> process never goes straight back to <b>running</b>. When its I/O completes it goes to <b>ready</b> first and waits for the scheduler. And an <b>interrupt</b> sends a running process back to <b>ready</b>, not to waiting.</p>')}`
        },
        {
          id: 'pcb', h: 'Process Control Block (PCB) and context switch',
          html: `
<p>Every process is represented in the OS by a <b>Process Control Block (PCB)</b>, also called a <b>task control block</b>. It is a record holding everything the OS needs to know about that process.</p>
${tbl(['PCB item', 'Contains'], [
            ['1. <b>Process state</b>', 'new, ready, running, waiting, halted'],
            ['2. <b>Program counter</b>', 'Address of the <b>next instruction</b> to run'],
            ['3. <b>CPU registers</b>', 'Accumulators, index registers, stack pointers, general-purpose registers, condition codes'],
            ['4. <b>CPU-scheduling information</b>', 'Process priority, pointers to scheduling queues'],
            ['5. <b>Memory-management information</b>', 'Limit registers or page tables'],
            ['6. <b>Accounting information</b>', 'CPU and real time used, time limits, account numbers, job/process numbers'],
            ['7. <b>I/O status information</b>', 'Outstanding I/O requests, I/O devices allocated, list of open files']
          ])}
${memo('<p>"<b>S</b>ome <b>P</b>eople <b>R</b>eally <b>S</b>hould <b>M</b>ake <b>A</b>n <b>I</b>nventory": State, Program counter, Registers, Scheduling, Memory, Accounting, I/O.</p>')}
<h3>Context switch</h3>
<p>Switching the CPU from one process to another: the OS <b>saves</b> the state of the old process into its PCB and <b>reloads</b> the saved state of the new one. Context-switch time is <b>pure overhead</b>, because no useful work happens during it, so it should be minimised.</p>
${an('<p>Swapping which video you watch on a shared TV: you note the exact minute (save to PCB), then load the other person\'s video at their bookmark (reload from PCB). While you are switching, nobody is watching anything.</p>')}`
        },
        {
          id: 'concurrent', h: 'Creating and ending processes; independent vs cooperating',
          html: `
<ul>
<li>A process can create new processes through a <b>create-process system call</b>. The creator is the <b>parent</b>; the new ones are its <b>children</b> (who can create their own children).</li>
<li>A child gets resources either <b>directly from the OS</b> or as a <b>subset of the parent's</b> resources. Restricting children to a subset prevents a process from overloading the system by creating too many processes.</li>
<li>When a parent creates a child, either <b>(1) the parent keeps running concurrently</b> with its children, or <b>(2) the parent waits</b> until all children have terminated.</li>
<li>A process terminates when it finishes its last statement and calls the <b>exit</b> system call.</li>
</ul>
<h3>A parent may terminate a child because…</h3>
<ol>
<li>The child used more resources than it was allocated.</li>
<li>The child's task is no longer needed.</li>
<li>The parent is exiting, and the OS does not let a child continue without its parent. Killing all the children too is called <b>cascading termination</b>.</li>
</ol>
<h3>Independent vs cooperating processes</h3>
${tbl(['Independent process', 'Cooperating process'], [
            ['<b>Cannot affect or be affected</b> by other processes; shares no data', '<b>Can affect or be affected</b> by other processes; shares data'],
            ['<b>Deterministic</b>: result depends only on the input', 'Result <b>cannot be predicted</b>: depends on the order things run'],
            ['<b>Reproducible</b>: same input always gives same result', '<b>Nondeterministic</b>: same input may give different results'],
            ['Can be stopped and restarted with no ill effects', 'Needs mechanisms to <b>communicate and synchronise</b>']
          ])}`
        },
        {
          id: 'sched', h: 'Multiprogramming, queues and the 3 schedulers',
          html: `
<p>The goal of <b>multiprogramming</b> is to have some process running <b>at all times</b> to <b>maximise CPU utilisation</b>. When one process is waiting (e.g. for I/O), another ready process gets the CPU. It also increases <b>throughput</b> (work done per time unit, e.g. 17 processes per minute).</p>
<p>In the module's example, running two processes one after the other gives only <b>50% CPU utilisation</b> (the CPU sits idle during each input). Interleaving them with multiprogramming raises it to <b>100%</b>.</p>
<h3>Queues</h3>
<ul>
<li><b>Job queue</b>: all processes in the system.</li>
<li><b>Ready queue</b>: processes in main memory, ready and waiting to run.</li>
</ul>
<h3>The 3 schedulers</h3>
${tbl(['Scheduler', 'Also called', 'Job', 'How often'], [
            ['<b>Long-term</b>', 'Job scheduler', 'Picks processes from <b>secondary storage</b> and loads them into memory. Controls the <b>degree of multiprogramming</b> (how many processes are in memory).', '<b>Rarely</b> (minutes apart), so it can take its time choosing'],
            ['<b>Short-term</b>', 'CPU scheduler', 'Picks one of the <b>ready</b> processes and gives it the CPU.', '<b>Very often</b> (milliseconds), so it must be very fast'],
            ['<b>Medium-term</b>', '(swapper)', '<b>Swaps out</b> processes from memory to reduce the degree of multiprogramming (especially when <b>thrashing</b> occurs), and swaps them back in later. This is called <b>swapping</b>.', 'As needed']
          ])}
${memo('<p><b>Long</b>-term = <b>L</b>oads into memory. <b>Short</b>-term = <b>S</b>elects for CPU. <b>Medium</b>-term = <b>M</b>oves out (swap).</p>')}`
        },
        {
          id: 'preempt', h: 'Preemptive vs non-preemptive scheduling',
          html: `
<p>A CPU-scheduling decision can happen in 4 situations:</p>
<ol>
<li>Running → <b>waiting</b> (e.g. an I/O request).</li>
<li>Running → <b>ready</b> (e.g. an interrupt).</li>
<li>Waiting → <b>ready</b> (e.g. I/O completed).</li>
<li>The process <b>terminates</b>.</li>
</ol>
<p>In 1 and 4 there is no choice: a new process must be picked. If scheduling happens <b>only in 1 and 4</b>, it is <b>non-preemptive</b>. Otherwise it is <b>preemptive</b>.</p>
${tbl(['Non-preemptive', 'Preemptive'], [
            ['Once a process gets the CPU it <b>keeps it</b> until it finishes or switches to waiting. Nobody interrupts it.', 'The CPU can be <b>taken away</b> from a running process (time slice runs out, or a more important process arrives). The process goes back to the ready queue.'],
            ['FCFS, SJF, Priority (non-preemptive)', 'SRTF, Priority (preemptive), Round Robin']
          ])}
${an('<p><b>Non-preemptive</b>: a single-stall restroom. Whoever is inside stays until done. <b>Preemptive</b>: a basketball court with a timer, or where the team captain can call you off.</p>')}`
        },
        {
          id: 'criteria', h: 'The 5 scheduling criteria and the formulas',
          html: `
${tbl(['Criterion', 'Meaning', 'Want it'], [
            ['<b>CPU utilisation</b>', 'How busy the CPU is (0–100%; real systems 40% light load to 90% heavy load)', '<b>Maximise</b>'],
            ['<b>Throughput</b>', 'Number of processes completed per time unit', '<b>Maximise</b>'],
            ['<b>Turnaround time</b>', 'From <b>submission</b> to <b>completion</b> (includes waiting for memory, in the ready queue, running, and doing I/O)', '<b>Minimise</b>'],
            ['<b>Waiting time</b>', 'Total time spent <b>waiting in the ready queue</b>', '<b>Minimise</b>'],
            ['<b>Response time</b>', 'From submission to the <b>first response</b> (when it starts responding, not when output is finished)', '<b>Minimise</b>']
          ])}
${memo('<p>Maximise the two "<b>U-T</b>" ones: <b>U</b>tilisation and <b>T</b>hroughput. Minimise all the "<b>times</b>".</p>')}
<p>Usually the <b>average</b> is optimised, but sometimes the minimum or maximum is better (e.g. minimise the maximum response time so that every user gets good service). For interactive systems, <b>minimising the variance</b> of response time can matter more than the average: predictable beats fast-but-erratic.</p>
<h3>The formulas you will use in every problem</h3>
<div class="callout tip"><span class="ct">Write these on your exam paper first</span>
<p><b>Turnaround Time (TAT) = Completion Time − Arrival Time</b></p>
<p><b>Waiting Time (WT) = Start Time − Arrival Time</b> (non-preemptive)<br>or, always true: <b>WT = TAT − Burst Time</b></p>
<p><b>Average WT</b> = sum of all WT ÷ number of processes &nbsp;·&nbsp; <b>Average TAT</b> = sum of all TAT ÷ number of processes</p>
<p>For <b>preemptive</b> algorithms, the module writes WT as a sum of pieces: (first start − arrival) + (next start − when it last stopped) + … e.g. P1 = (0−0) + (4−1) = 3.</p></div>
${trap('<p>The module\'s formula box has the two "Average" labels mixed up. It should read: Average Waiting Time = sum of waiting times ÷ number of processes, and Average Turnaround Time = sum of turnaround times ÷ number of processes.</p>')}`
        },
        {
          id: 'howto', h: 'How to solve any CPU-scheduling problem (step by step)',
          html: `
${demo('symbols:cpu')}
<ol class="steps">
<li><b>Copy the table</b> (process, arrival, burst, priority if given) and add empty columns: Start, Completion, TAT, WT.</li>
<li><b>Start a timeline at t = 0.</b> Ask: <i>"Who has arrived by now?"</i> Only those can be picked.</li>
<li><b>Pick using the algorithm's rule</b> (first arrived / shortest burst / highest priority / shortest remaining / next in circle).</li>
<li><b>Draw a box</b> on the Gantt chart with the process name and write the start and end times underneath.</li>
<li><b>Non-preemptive</b>: the box lasts the whole burst. <b>Preemptive</b>: check again every time a new process arrives (SRTF, priority) or when the quantum ends (RR).</li>
<li>Repeat until every process is done. If nobody has arrived yet, draw an <b>idle</b> box.</li>
<li>Read each process's <b>completion time</b> from the chart. Compute <b>TAT = CT − AT</b> and <b>WT = TAT − BT</b>.</li>
<li>Add up each column and divide by the number of processes. Show the fraction too (e.g. 23/4 = 5.75 ms).</li>
</ol>
${tip('<p><b>Ties</b>: if two processes are equal on the algorithm\'s rule, use <b>FCFS</b> (the one that arrived first) to break the tie. In priority problems, check which way the numbers go. In this module the <b>lowest number = highest priority</b>.</p>')}
${tip('<p><b>Check yourself</b>: the last completion time must equal the sum of all bursts (plus any idle time). For 5+3+8+6 the chart must end at 22.</p>')}`
        },
        {
          id: 'algos', h: 'The 6 algorithms, each with the module\'s worked example',
          html: `
<p>All examples use the module's processes: <b>P1 = 5, P2 = 3, P3 = 8, P4 = 6 ms</b> of burst. Either all arrive at 0, or they arrive at 0, 1, 2, 3. Every chart and table below is calculated live, so you can trust the numbers.</p>
<h3>1. First-Come, First-Served (FCFS): non-preemptive</h3>
<p>The simplest. Whoever requests the CPU first gets it first. Like a queue at a bank.</p>
<details class="expl" open><summary>Example 1: all arrive at time 0 (answer: avg WT 7.25 ms, avg TAT 12.75 ms)</summary>${demo('cpu:fcfs:zero')}</details>
<details class="expl"><summary>Example 2: arrivals 0, 1, 2, 3 (answer: 5.75 ms and 11.25 ms)</summary>${demo('cpu:fcfs:arr')}</details>
<h3>2. Shortest Job First (SJF): non-preemptive</h3>
<p>When the CPU is free, give it to the waiting process with the <b>smallest next CPU burst</b>. Ties: FCFS.</p>
<details class="expl" open><summary>Example 1: all arrive at 0 (answer: 6.25 ms and 11.75 ms)</summary>${demo('cpu:sjf:zero')}</details>
<details class="expl"><summary>Example 2: arrivals 0, 1, 2, 3 (answer: 5.25 ms and 10.75 ms)</summary>${demo('cpu:sjf:arr')}</details>
${trap('<p>In SJF with arrivals, at t = 0 only P1 has arrived, so <b>P1 runs first even though it is not the shortest</b>. You can only choose among processes that have arrived.</p>')}
<h3>3. Priority scheduling: non-preemptive</h3>
<p>Each process has a priority; the highest priority runs first. Common in batch systems. Same priority: FCFS. Priority can be based on memory needs, time needs or other resources. <b>Here: lowest number = highest priority</b>.</p>
<details class="expl" open><summary>Example: priorities P1=1, P2=3, P3=2, P4=4, all arrive at 0 (answer: 8.5 ms and 14 ms)</summary>${demo('cpu:prio:zero')}</details>
${fix('<p>The PDF\'s priority table is scrambled when printed. The values that give the module\'s answers (34/4 = 8.5 and 56/4 = 14) are priorities <b>P1 = 1, P2 = 3, P3 = 2, P4 = 4</b>, so the order is P1 → P3 → P2 → P4.</p>')}
<h3>4. Shortest Remaining Time First (SRTF): preemptive SJF</h3>
<p>Like SJF, but whenever a new process <b>arrives</b>, compare its burst with what is <b>left</b> of the running process. If the newcomer is shorter, it <b>preempts</b> (kicks out) the running one.</p>
<details class="expl" open><summary>Example: arrivals 0, 1, 2, 3 (answer: 5 ms and 10.5 ms)</summary>${demo('cpu:srtf:arr')}</details>
<h3>5. Priority scheduling: preemptive</h3>
<p>When a process arrives, compare its priority with the running process. If the newcomer's priority is higher, it takes the CPU.</p>
<details class="expl" open><summary>Example: arrivals 0, 1, 2, 3, priorities 1, 3, 2, 4 (answer: 7 ms and 12.5 ms)</summary>${demo('cpu:pprio:arr')}</details>
<p class="small muted">In this example no preemption actually happens because P1 already has the best priority (1). Try the solver with other priorities to see preemption.</p>
<h3>6. Round Robin (RR): preemptive</h3>
<p>Made for <b>time-sharing</b> systems. Each process gets at most one <b>time quantum</b> (time slice) at a time. The ready queue is <b>circular</b>: if a process is not done when its quantum ends, it goes to the <b>back of the queue</b>.</p>
<details class="expl" open><summary>Example: quantum = 3 ms, arrivals 0, 1, 2, 3 (answer: 8.5 ms and 14 ms)</summary>${demo('cpu:rr:arr')}</details>
${tip('<p><b>RR queue rule</b>: when a process\'s quantum ends at the same moment a new process arrives, put the <b>new arrival in the queue first</b>, then the process that just got cut off. That is how the module\'s answer is reached.</p>')}
<h3>Choosing the RR quantum</h3>
<ul>
<li>Quantum <b>too large</b> (infinite): RR becomes <b>FCFS</b>.</li>
<li>Quantum <b>too small</b>: <b>context-switch overhead</b> becomes significant.</li>
<li>Rule of thumb: <b>80% of CPU bursts</b> should be <b>shorter than the quantum</b>.</li>
</ul>
${go('#/solve/cpu', 'Practise in the CPU scheduling solver →')}`
        },
        {
          id: 'compare', h: 'Cheat table: all 6 algorithms',
          html: `
${tbl(['Algorithm', 'Preemptive?', 'Picks…', 'Remember'], [
            ['<b>FCFS</b>', 'No', 'Earliest arrival', 'Simplest'],
            ['<b>SJF</b>', 'No', 'Smallest burst among arrived', 'Ties → FCFS'],
            ['<b>Priority (NP)</b>', 'No', 'Highest priority among arrived', 'Common in batch systems'],
            ['<b>SRTF</b>', 'Yes', 'Smallest <i>remaining</i> time', 'Preemptive version of SJF'],
            ['<b>Priority (P)</b>', 'Yes', 'Highest priority; newcomer can preempt', ''],
            ['<b>Round Robin</b>', 'Yes', 'Next in circular queue, max one quantum', 'For time-sharing; quantum size matters']
          ])}`
        }
      ],
      summary: [
        'Process = program in execution (active). Program = passive file.',
        'Memory layout: stack (locals, params), heap (dynamic), data (global/static), text (code, PC).',
        '5 states: new, ready, running, waiting, terminated. Waiting → ready (never straight to running).',
        'PCB has 7 parts: state, PC, registers, scheduling, memory, accounting, I/O status.',
        'Context switch = save + reload state; pure overhead.',
        'Long-term (job) loads into memory; short-term (CPU) picks from ready queue, fast; medium-term swaps out.',
        'Non-preemptive: FCFS, SJF, Priority. Preemptive: SRTF, Priority, RR.',
        'TAT = CT − AT; WT = TAT − BT. Maximise utilisation & throughput; minimise the times.',
        'RR: quantum too big → FCFS; too small → overhead; 80% of bursts < quantum.'
      ]
    },

    /* ===================================================== MODULE 3 */
    {
      id: 3,
      title: 'Memory Management',
      short: 'Memory management',
      kind: 'Memorize + Solve',
      weight: 'High',
      mins: 100,
      blurb: 'Address binding, logical vs physical addresses, partitions with first/best/worst fit, fragmentation, paging and segmentation.',
      sections: [
        {
          id: 'what', h: 'Start here: what is memory management?',
          html: `
<p><b>Memory management</b> is the OS function that manages <b>primary memory (RAM)</b> and moves processes back and forth between main memory and disk during execution. It:</p>
<ul>
<li>Keeps track of <b>every memory location</b>, whether allocated or free.</li>
<li>Decides <b>how much</b> memory each process gets and <b>which process gets memory when</b>.</li>
<li>Updates the status whenever memory is freed.</li>
</ul>
${an('<p>RAM is a <b>parking lot</b>. Processes are <b>cars</b>. The OS is the <b>parking attendant</b> who knows which slots are free, decides which car parks where, and frees the slot when a car leaves. Most of this module is about <i>which slot to give each car</i>, and how much space gets wasted.</p>')}
<p>A program sits on disk as a binary executable and must be brought into memory before the CPU can run it. Processes on disk waiting to be brought in form the <b>job queue</b> (input queue).</p>`
        },
        {
          id: 'binding', h: 'Address binding: compile, load, execution time',
          html: `
<p><b>Address binding</b> = mapping addresses from one address space to another (e.g. from a program's own addresses to real RAM addresses). A program goes through these steps:</p>
<p class="mono small">Source program → <b>Compiler/Assembler</b> → Object module → <b>Linkage editor</b> (+ other object modules, system library) → Load module → <b>Loader</b> (+ dynamically loaded system library) → In-memory binary image</p>
<p>Binding can happen at three times:</p>
${tbl(['When', 'What happens', 'Catch'], [
            ['<b>Compile time</b>', 'If you already know where the process will sit in memory, the compiler produces <b>absolute addresses</b> (embedded in the executable). Loading is very fast.', 'If that memory is already used by another process, the program crashes and must be <b>recompiled</b>.'],
            ['<b>Load time</b>', 'Location unknown at compile time, so the compiler makes <b>relocatable addresses</b>. The <b>loader</b> adds the base address to turn them into absolute addresses.', 'If the base address changes, the process must be <b>reloaded</b>.'],
            ['<b>Execution time (run time)</b>', 'Binding is delayed until the program runs; the process <b>can move</b> in memory during execution (needed for things like <b>compaction</b>).', 'Needs hardware support (the MMU).']
          ])}
<h3>Dynamic loading and dynamic linking</h3>
<ul>
<li><b>Dynamic loading</b>: a routine is <b>not loaded until it is called</b>. Routines wait on disk in relocatable format. Gives better memory-space utilisation.</li>
<li><b>Linking</b>: combining modules of code and data into a single executable file.</li>
<li><b>Dynamic linking</b>: libraries are linked at <b>execution time</b>, so the program file stays small.</li>
</ul>`
        },
        {
          id: 'logical', h: 'Logical vs physical address, the MMU',
          html: `
${tbl(['Logical address', 'Physical address'], [
            ['Generated by the <b>CPU</b>', 'Seen by the <b>memory unit</b> (the real location in RAM)'],
            ['Also called virtual address', 'The actual hardware address']
          ])}
<ul>
<li>Compile-time and load-time binding: logical and physical addresses are the <b>same</b>.</li>
<li>Execution-time binding: they <b>differ</b>.</li>
<li>The run-time mapping from logical to physical is done by the <b>Memory Management Unit (MMU)</b>, a <b>hardware</b> device.</li>
</ul>
<h3>Relocation register example</h3>
<p>The base register becomes a <b>relocation register</b>. Its value is <b>added</b> to every address the process generates.</p>
<svg class="diagram" viewBox="0 0 560 130" role="img" aria-label="CPU sends 346, MMU adds 14000, memory receives 14346">
  <rect class="box" x="10" y="45" width="80" height="44" rx="8"/><text x="50" y="72" text-anchor="middle" font-weight="700">CPU</text>
  <path class="line" d="M90,67 L190,67"/><text x="140" y="58" text-anchor="middle" class="lbl">logical 346</text>
  <rect class="box-a" x="190" y="25" width="170" height="84" rx="8"/><text x="275" y="52" text-anchor="middle" font-weight="700">MMU</text><text x="275" y="76" text-anchor="middle">relocation reg</text><text x="275" y="96" text-anchor="middle" font-weight="700">+ 14000</text>
  <path class="line" d="M360,67 L460,67"/><text x="410" y="58" text-anchor="middle" class="lbl">physical 14346</text>
  <rect class="box" x="460" y="45" width="90" height="44" rx="8"/><text x="505" y="72" text-anchor="middle" font-weight="700">Memory</text>
</svg>
<p><b>Physical = relocation register + logical.</b> Base 14000: logical 0 → 14000; logical 346 → <b>14346</b>.</p>`
        },
        {
          id: 'alloc', h: 'Memory allocation techniques (overview)',
          html: `
<p><b>Memory allocation</b> = reserving part of memory for programs and processes. Main memory has two parts: <b>low memory</b> holds the <b>OS</b>, <b>high memory</b> holds <b>user processes</b>.</p>
${tbl(['Technique', 'One-line idea'], [
            ['<b>Single partition</b>', 'OS gets some memory, one user program gets the rest. MMU adds a value to translate addresses. <b>No multiprogramming.</b>'],
            ['<b>Fixed partitions (MFT)</b>', 'Memory is cut into a fixed number of partitions; one process per partition.'],
            ['<b>Variable/dynamic partitions (MVT)</b>', 'Partitions are made to the exact size each job needs, as jobs arrive.'],
            ['<b>Relocatable variable partitions (MRVT)</b>', 'MVT plus <b>compaction</b> (moving jobs together to merge free space).'],
            ['<b>Paging</b>', 'Process split into equal-size <b>pages</b>, memory into equal-size <b>frames</b>; pages can go anywhere.'],
            ['<b>Segmentation</b>', 'Process split into variable-size <b>segments</b> (main, functions, stack…).']
          ])}`
        },
        {
          id: 'mft', h: 'Fixed partitions (MFT), first-fit and best-fit',
          html: `
<p>The <b>oldest and simplest</b> way to fit more than one process in memory. The <b>number</b> of partitions is fixed (sizes may differ). Each partition holds <b>one process</b>, so the <b>degree of multiprogramming = number of partitions</b>. Jobs are taken from the queue in <b>FCFS</b> order.</p>
<h3>Two ways to place jobs</h3>
${tbl(['Method', 'Rule'], [
            ['<b>First-fit</b>', 'Give the job the <b>first</b> free partition (from the top) that is big enough. No searching for the best one.'],
            ['<b>Best-fit</b>', 'Search <b>all</b> free partitions and give the job the <b>smallest one that still fits</b> (closest fit).']
          ])}
${trap('<p><b>Strict FCFS</b>: if the job at the front of the queue cannot fit anywhere, it waits, and <b>every job behind it must also wait</b>, even if a smaller later job would fit. In the module, Job 4 (2K) waits behind Job 3 even though Partition 3 is free.</p>')}
${demo('symbols:mem')}
<h3>Fragmentation: wasted memory</h3>
${tbl(['Type', 'Meaning', 'How to compute (fixed partitions)'], [
            ['<b>Internal fragmentation (IF)</b>', 'Waste <b>inside</b> a partition: the partition is bigger than the process in it.', 'Sum of (partition size − job size) for every <b>occupied</b> partition'],
            ['<b>External fragmentation (EF)</b>', 'A partition is <b>free but too small</b> for any waiting job.', 'Sum of the sizes of <b>free</b> partitions while a job is <b>waiting</b>']
          ])}
<p><b>Memory utilisation = (total size of jobs inside partitions ÷ total memory available) × 100</b></p>
${an('<p>A 6-seat table given to a group of 4: the 2 empty seats at that table are <b>internal</b> fragmentation. An empty 2-seat table that no waiting group fits into is <b>external</b> fragmentation.</p>')}
<h3>The module's example</h3>
<p>32K memory: OS 10K, user partitions <b>8K, 6K, 4K, 4K</b> (22K for users). Jobs in queue: <b>Job 1 = 4K, Job 2 = 6K, Job 3 = 6K, Job 4 = 2K</b>.</p>
<details class="expl" open><summary>First-fit (answer: IF = 4K, EF = 8K, utilisation 45.45%)</summary>${demo('fixed:first')}</details>
<details class="expl" open><summary>Best-fit (answer: IF = 4K, EF = 0, utilisation 81.82%)</summary>${demo('fixed:best')}</details>
${fix('<p>The best-fit slide says "Assign Job 4 (2K) to User Partition 4 (8K)… for Job 3". It should say Partition 4 is <b>4K</b>, and the reason is for <b>Job 4</b>. The module shows the result as 81.81%; rounded properly it is 81.82%. Either is fine.</p>')}
<h3>Other problems with fixed partitions</h3>
<ol>
<li>What if a process asks for more memory? Kill it, return an "out of memory" message, or move it to a bigger partition (if dynamic relocation is allowed).</li>
<li>How should the partition sizes be chosen?</li>
<li>MFT suffers from <b>both internal and external fragmentation</b>.</li>
</ol>
${go('#/solve/mem', 'Practise in the memory solver →')}`
        },
        {
          id: 'mvt', h: 'Variable partitions (MVT), holes, compaction',
          html: `
<p>In <b>MVT</b> the partitions are not fixed. At first all user memory is one big free block called a <b>hole</b>. When a job arrives, the OS finds a hole big enough and gives the job <b>only what it needs</b>; the rest stays a (smaller) hole.</p>
<h3>Choosing a hole</h3>
${tbl(['Method', 'Rule', 'Effect'], [
            ['<b>First fit</b>', 'First hole big enough', 'Generally <b>fastest</b>; free space drifts to higher memory; tends to cause external fragmentation'],
            ['<b>Best fit</b>', 'Smallest hole big enough', 'Smallest leftover hole, but may leave many tiny useless holes'],
            ['<b>Worst fit</b>', 'Largest hole', 'Largest leftover hole; tends to scatter unused space']
          ])}
<h3>Key facts</h3>
<ul>
<li>If a hole is too big, it is <b>split</b>: one part to the job, the rest back to the set of holes.</li>
<li>When a job ends, its memory becomes a hole. If it is next to other holes, they <b>merge</b> into one bigger hole. This is <b>coalescing</b>.</li>
<li><b>MVT has no internal fragmentation</b> (jobs get exactly what they need) but still has <b>external fragmentation</b>.</li>
<li>The fix is <b>compaction</b>: shuffle memory so that all the free space is together in one big block. It is only possible if relocation is <b>dynamic (execution time)</b>. MVT with compaction = <b>MRVT</b>.</li>
</ul>
${an('<p><b>Compaction</b> is like asking everyone on a bench to scoot to one side so that a new person can sit down.</p>')}
<h3>The module's example</h3>
<p>256K memory, OS uses the first 40K. Jobs (all arrive at 0, FCFS): J1 60K/10ms, J2 100K/5ms, J3 30K/20ms, J4 70K/8ms, J5 50K/15ms.</p>
<details class="expl" open><summary>MVT with first-fit, no compaction (last job finishes at 25 ms)</summary>${demo('mvt:first')}</details>
<details class="expl" open><summary>With compaction, MRVT (last job finishes at 20 ms)</summary>${demo('mvt:compact')}</details>
${fix('<p>The module labels the second table "best-fit". With these jobs, best-fit alone gives the same 25 ms as first-fit. The 20 ms result comes from the <b>compaction</b> step shown on that slide: at t = 5 the free holes are 30K + 26K = 56K, so compaction makes room for Job 5 (50K).</p>')}`
        },
        {
          id: 'paging', h: 'Paging',
          html: `
<p>Paging lets a process's memory be <b>non-contiguous</b> (spread out), which removes external fragmentation.</p>
<ul>
<li>Physical memory is divided into fixed-size blocks called <b>frames</b>.</li>
<li>A process is divided into blocks of the same size called <b>pages</b>. <b>Frame size = page size.</b></li>
<li>Pages can sit in <b>any</b> free frames. A <b>page table</b> records which frame holds each page.</li>
<li>Virtual memory: a section of the hard disk set up to act like RAM. The part of the disk that acts as memory is the <b>page file</b>.</li>
</ul>
${an('<p>A book (process) is cut into equal pages and stored on any free shelf slots (frames) in a library. The <b>page table</b> is the index card saying "page 0 is in slot 5, page 1 is in slot 6…".</p>')}
<h3>Translating an address</h3>
${demo('symbols:paging')}
<p>Every CPU address is a <b>logical address</b> made of two parts:</p>
<p><span class="addr"><span class="p">page number p</span><span class="d">offset d</span></span></p>
<ul>
<li><b>p = logical address ÷ page size</b> (whole-number part). It is the index into the page table.</li>
<li><b>d = logical address mod page size</b> (the remainder). It is the position inside the page.</li>
<li>Look up frame <b>f</b> = page table[p].</li>
<li><b>Physical address = f × page size + d</b></li>
</ul>
<p>In binary: if the logical address space is 2<sup>m</sup> and the page size is 2<sup>n</sup>, then the <b>high m − n bits</b> are the page number and the <b>low n bits</b> are the offset.</p>
<details class="expl" open><summary>Module example: memory 32 bytes, process 16 bytes, page size 4 bytes, page table 0→5, 1→6, 2→1, 3→2</summary>${demo('paging')}</details>
${tip('<p>Count: process pages = 16 ÷ 4 = <b>4 pages</b> (2 bits for p). Memory frames = 32 ÷ 4 = <b>8 frames</b> (3 bits for f). Page size 4 = 2² → <b>2 offset bits</b>. So the logical address has 4 bits and the physical address has 5 bits.</p>')}
<h3>Fragmentation in paging</h3>
<ul>
<li><b>No external fragmentation</b>: any free frame can be used.</li>
<li><b>Internal fragmentation is possible</b>: the last page may not fill its frame.</li>
</ul>
<p><b>Example</b>: page size 2,048 bytes, process 72,766 bytes. 72,766 ÷ 2,048 = 35 full pages + 1,086 bytes, so <b>36 pages</b>. Internal fragmentation = 2,048 − 1,086 = <b>962 bytes</b>. Worst case: n pages + 1 byte, which wastes almost a whole frame.</p>
${go('#/solve/paging', 'Practise address translation →')}`
        },
        {
          id: 'seg', h: 'Segmentation',
          html: `
<p>In <b>segmentation</b> a job is divided into <b>segments of different sizes</b>, one for each logical part: main program, functions/subroutines (e.g. Sqrt), stack, symbol table, data structures. Each segment is its own logical address space and has a <b>name and a length</b>.</p>
<ul>
<li>Segments are loaded into non-contiguous memory, but <b>each segment is contiguous</b> inside itself.</li>
<li>The OS keeps a <b>segment table</b> for each process. Each entry has a <b>base</b> (starting address in memory) and a <b>limit</b> (length of the segment).</li>
<li>An address is (<b>segment number s</b>, <b>offset d</b>).</li>
</ul>
<div class="callout tip"><span class="ct">Rule</span><p>If <b>d &lt; limit</b> → physical address = <b>base + d</b>.<br>If <b>d ≥ limit</b> → <b>trap</b> to the OS (addressing error).</p></div>
<details class="expl" open><summary>Module example</summary>${demo('seg')}</details>
<h3>Paging vs segmentation</h3>
${tbl(['', 'Paging', 'Segmentation'], [
            ['Block size', '<b>Fixed</b> (pages = frames)', '<b>Variable</b> (each segment its own length)'],
            ['Split by', 'Hardware page size', 'Logical parts of the program'],
            ['Table', 'Page table: page → frame', 'Segment table: base + limit'],
            ['Physical address', 'frame × page size + offset', 'base + offset (if offset &lt; limit)'],
            ['Fragmentation', 'Internal (last page), no external', 'External possible, no internal']
          ])}`
        }
      ],
      summary: [
        'Address binding at compile time (absolute address), load time (relocatable, loader adds base) or execution time (process can move; needs MMU).',
        'Logical address = from CPU; physical = seen by memory. MMU is hardware. Physical = relocation register + logical (14000 + 346 = 14346).',
        'Fixed partitions (MFT): first-fit = first big enough, best-fit = smallest that fits. Strict FCFS.',
        'IF = waste inside occupied partitions; EF = free partitions too small for the waiting job. Utilisation = jobs ÷ total × 100.',
        'MVT: holes, split, coalesce. No internal fragmentation, still external. Compaction (MRVT) fixes it; needs dynamic relocation.',
        'First fit fastest; best fit smallest leftover; worst fit largest leftover.',
        'Paging: frame = page size; p = LA ÷ size, d = LA mod size, PA = f × size + d. No external frag; internal frag on the last page.',
        'Segmentation: variable-size segments; PA = base + d if d < limit, else trap.'
      ]
    },

    /* ===================================================== MODULE 4 */
    {
      id: 4,
      title: 'Virtual Memory',
      short: 'Virtual memory',
      kind: 'Memorize + Solve',
      weight: 'High',
      mins: 60,
      blurb: 'Demand paging, page faults, and solving FIFO, Optimal and LRU page-replacement problems.',
      sections: [
        {
          id: 'what', h: 'Start here: what is virtual memory?',
          html: `
<p>The techniques in Module 3 all need the <b>whole process</b> in memory before it can run. <b>Virtual memory</b> is a technique that lets a process run even when it is <b>only partly in memory</b>. Programs can even be <b>larger than physical memory</b>.</p>
<p>It separates <b>logical memory</b> (what the programmer sees: one huge, uniform space) from <b>physical memory</b> (the real, smaller RAM). Programmers no longer worry about memory size.</p>
${an('<p>Your <b>desk</b> is RAM; the <b>bookshelf</b> is the disk. You don\'t need every book on your desk to study, only the ones you are using right now. When you need another, you fetch it, and if the desk is full you put one back on the shelf. Which one to put back is the whole "page replacement" topic.</p>')}
<p>Why it works: real programs don't use all their code at once. For example, code that handles <b>rare error conditions</b> is almost never executed.</p>
<h3>3 benefits</h3>
<ol>
<li>A program is <b>no longer limited by the size of physical memory</b>.</li>
<li>Each program uses less physical memory, so <b>more programs can run at the same time</b>.</li>
<li><b>Less I/O</b> is needed to load or swap programs, so each program <b>runs faster</b>.</li>
</ol>`
        },
        {
          id: 'demand', h: 'Demand paging and page faults',
          html: `
<p><b>Demand paging</b> is like paging with swapping, except that instead of swapping in the whole process, the <b>pager</b> brings in <b>only the pages that are needed</b>. This is called <b>lazy swapping</b>.</p>
<ul>
<li>Each page-table entry has a <b>valid–invalid bit</b>: <b>valid (v)</b> = the page is in memory; <b>invalid (i)</b> = the page is on secondary storage (disk).</li>
<li>If a process uses a page that is not in memory, a <b>page fault</b> occurs: a <b>trap</b> to the OS.</li>
<li><b>Pure demand paging</b>: start a process with <b>no pages</b> in memory and <b>never bring a page in until it is required</b>. The very first instruction causes a fault.</li>
<li>It works well because of <b>locality of reference</b>: programs spend most of their time in loops and a few functions that call each other, so they don't touch a new page on every instruction.</li>
<li>The <b>page-fault rate must be kept low</b>, otherwise the effective access time rises and everything slows down.</li>
</ul>
${trap('<p>"Lazy swapper" = <b>pager</b> (it swaps pages, not whole processes). And a page fault is <b>not an error in the program</b>; it is the normal way pages get loaded.</p>')}`
        },
        {
          id: 'replace', h: 'When memory is full: page replacement',
          html: `
<p>If a page must come in but there are <b>no free frames</b> (memory is over-allocated), the OS could kill the process, but that defeats the purpose. Instead it does <b>page replacement</b>: it removes a page already in memory (the <b>victim</b>) to make room.</p>
<h3>Page-fault service routine with replacement</h3>
<ol class="steps">
<li>Find the location of the desired page on the disk.</li>
<li>Find a free frame.</li>
<li>If there is a free frame, use it.</li>
<li>Otherwise, use a <b>page-replacement algorithm</b> to choose a <b>victim</b> frame.</li>
<li>Write the victim page to the disk; update the page and frame tables.</li>
<li>Read the desired page into the freed frame; update the tables.</li>
<li>Restart the user process.</li>
</ol>
<h3>The modify (dirty) bit</h3>
<p>With no free frames, <b>two</b> page transfers are needed (one out, one in), which doubles the fault service time. To reduce this, each page has a <b>modify bit (dirty bit)</b>, set when the page is written to. If the bit is <b>0</b> (not modified) the page does not need to be written back to disk; it can simply be overwritten.</p>
<h3>The 2 big problems of demand paging</h3>
<ol>
<li><b>Frame allocation</b>: how many frames does each process get?</li>
<li><b>Page replacement</b>: which page should be removed?</li>
</ol>`
        },
        {
          id: 'algos', h: 'FIFO, Optimal and LRU, with the module\'s examples',
          html: `
<p>A good algorithm has a <b>low page-fault rate</b>. To compare them, we run each one on a <b>reference string</b> (the list of pages a program asks for, in order) and count the faults.</p>
${demo('symbols:page')}
<h3>How to solve on paper</h3>
<ol class="steps">
<li>Write the reference string across the top. Under it, draw one row per frame.</li>
<li>For each page in the string: is it already in a frame? <b>Yes → hit</b>, copy the column unchanged. <b>No → fault</b> (mark it F).</li>
<li>On a fault, if a frame is empty, put the page there. If all frames are full, use the algorithm's rule to pick the victim and replace it.</li>
<li>Count the Fs. That is the number of page faults.</li>
</ol>
${tip('<p>The first few references always fault (frames start empty). With 3 frames, the first 3 different pages are always faults for every algorithm.</p>')}
<p>Module example: <b>3 frames</b>, reference string <b>7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 2, 1, 2, 0, 1, 7, 0, 1</b>.</p>
<h3>1. FIFO (First-In, First-Out)</h3>
<p>Replace the <b>oldest</b> page: the one that has been in memory longest. The OS just keeps a FIFO queue: replace from the head, insert at the tail.</p>
<details class="expl" open><summary>FIFO: 15 page faults</summary>${demo('page:fifo')}</details>
<ul>
<li>Easy to understand and program, but performance is <b>not always good</b> (the oldest page might still be in heavy use).</li>
<li>A bad choice only <b>raises the fault rate</b>; it never makes the program run incorrectly.</li>
</ul>
<h3>Belady's anomaly</h3>
<p>Normally <b>more frames → fewer faults</b>. But with FIFO, sometimes <b>more frames → more faults</b>. That is <b>Belady's anomaly</b>. Reference string <b>1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5</b>: 3 frames give 9 faults, but 4 frames give 10.</p>
${demo('belady')}
<h3>2. Optimal (OPT)</h3>
<p>Replace the page that <b>will not be used for the longest time</b> in the future. It has the <b>lowest fault rate of all</b> algorithms, but it needs to know the future, so it is <b>hard to implement</b>. It is used mainly for <b>comparison studies</b>.</p>
<details class="expl" open><summary>Optimal: 9 page faults</summary>${demo('page:opt')}</details>
<p>Ignoring the first 3 unavoidable faults, Optimal (6) is <b>twice as good</b> as FIFO (12).</p>
<h3>3. LRU (Least Recently Used)</h3>
<p>Use the recent past to guess the near future: replace the page that <b>has not been used for the longest time</b>. Considered <b>quite good</b> and often used. The major problem is <b>how to implement</b> it.</p>
<details class="expl" open><summary>LRU: 12 page faults</summary>${demo('page:lru')}</details>
${memo('<p><b>FIFO</b> looks at when a page <b>arrived</b>. <b>LRU</b> looks <b>backward</b> at when it was last <b>used</b>. <b>Optimal</b> looks <b>forward</b> at when it will be used next.</p>')}
${tbl(['Algorithm', 'Victim', 'Faults (module example)', 'Notes'], [
            ['<b>FIFO</b>', 'Oldest page in memory', '15', 'Simple; suffers Belady\'s anomaly'],
            ['<b>Optimal</b>', 'Page not used for the longest time in the <b>future</b>', '9', 'Lowest possible; needs future knowledge; for comparison'],
            ['<b>LRU</b>', 'Page not used for the longest time in the <b>past</b>', '12', 'Good and common; hard to implement']
          ])}
${go('#/solve/page', 'Practise page replacement →')}`
        }
      ],
      summary: [
        'Virtual memory runs processes that are only partly in memory; programs can be bigger than RAM.',
        'Benefits: not limited by physical memory, more programs at once, less I/O so faster.',
        'Demand paging = lazy swapping by the pager. Valid bit = in memory; invalid = on disk.',
        'Page fault = trap when the page is not in memory. Pure demand paging starts with zero pages.',
        'Locality of reference makes demand paging effective. Keep the fault rate low.',
        'Dirty/modify bit: if 0, the victim need not be written back to disk.',
        'FIFO = oldest (15 faults), Optimal = used farthest in future (9, lowest, needs future), LRU = least recently used (12).',
        'Belady\'s anomaly: with FIFO, more frames can give more faults (9 → 10).'
      ]
    },

    /* ===================================================== MODULE 5 */
    {
      id: 5,
      title: 'Mass Storage Management',
      short: 'Disks & disk scheduling',
      kind: 'Memorize + Solve',
      weight: 'High',
      mins: 80,
      blurb: 'Disk structure, access time, free-space management, file allocation methods and the 6 disk-scheduling algorithms.',
      sections: [
        {
          id: 'structure', h: 'Start here: how a hard disk is built',
          html: `
<p>Secondary storage must store a <b>very large amount of data permanently</b>. <b>Magnetic disks</b> provide most of it today. <b>Magnetic tape</b> was an early medium but is much slower; now it is used mainly for <b>backup</b>, rarely used data, and moving data between systems.</p>
<svg class="diagram" viewBox="0 0 520 220" role="img" aria-label="A disk platter with tracks, a sector, and a read-write head on an arm">
  <circle cx="170" cy="110" r="100" class="box-a"/><circle cx="170" cy="110" r="75" class="box"/><circle cx="170" cy="110" r="50" class="box-a"/><circle cx="170" cy="110" r="16" class="box"/>
  <path d="M170,10 A100,100 0 0 1 240,39 L223,57 A75,75 0 0 0 170,35 Z" fill="var(--accent)" opacity=".55"/>
  <path class="line" d="M500,40 L240,86" stroke-width="5"/><rect x="226" y="80" width="18" height="14" rx="3" fill="var(--bad)"/>
  <text x="300" y="30" class="lbl">sector (part of a track)</text>
  <text x="300" y="120" class="lbl">read-write head on an arm</text>
  <text x="20" y="215" class="lbl">tracks = the circles · cylinder = same track on every platter</text>
</svg>
${tbl(['Term', 'Meaning'], [
            ['<b>Platter</b>', 'A flat, rigid circle of metal or glass, covered on <b>both surfaces</b> with magnetic material. A disk has several.'],
            ['<b>Track</b>', 'One of the circles on a surface.'],
            ['<b>Sector</b>', 'A piece of a track (tracks are subdivided into sectors).'],
            ['<b>Cylinder</b>', 'All the tracks that can be reached <b>without moving the heads</b> (the same track position on every surface).'],
            ['<b>Read-write head</b>', 'Floats (flies) <b>microns above</b> the surface on a cushion of air. It does not touch.'],
            ['<b>Head crash</b>', 'The head touches the surface (e.g. on power failure) and scrapes off the recording medium, destroying data.'],
            ['<b>Rotation speed</b>', 'Typically <b>4,500 to 7,200 rpm</b> (10,000 rpm drives were new). Faster = higher transfer rate but louder and hotter.']
          ])}
${tbl(['Fixed-head system', 'Movable-head system'], [
            ['A separate head for <b>each track</b>', '<b>One head per surface</b>; the arm moves to the track'],
            ['Switches tracks quickly', 'Slower'],
            ['Very expensive (many heads)', 'Less expensive']
          ])}
<ul>
<li><b>Floppy disks</b> have a hard coating so the head can touch the surface without destroying data. A 3.5" floppy stores <b>1.44 MB</b>.</li>
<li>A disk has a <b>device directory</b> listing each file: name, location, length, type, owner, creation time, last use, protections. It is stored at a fixed address (e.g. 00001).</li>
<li>Modern disks are addressed as a big one-dimensional array of <b>logical blocks</b>, the <b>smallest unit of transfer</b>, usually <b>512 bytes</b> (sometimes 1,024).</li>
</ul>`
        },
        {
          id: 'clv', h: 'CLV vs CAV, and disk access time',
          html: `
${tbl(['', 'Constant Linear Velocity (CLV)', 'Constant Angular Velocity (CAV)'], [
            ['What is constant', '<b>Density of bits</b> per track', '<b>Number of bits</b> (sectors) per track'],
            ['Outer tracks', '<b>More</b> sectors (they are longer)', 'Same number of sectors; bits are less dense'],
            ['Rotation speed', '<b>Changes</b>: speeds up as the head moves from outer to inner tracks', '<b>Stays constant</b>'],
            ['Used in', '<b>CD-ROM, DVD-ROM</b>', '<b>Hard disks, floppy disks</b>']
          ])}
${memo('<p><b>CLV</b> = <b>L</b>aser discs (CD/DVD), speed changes. <b>CAV</b> = constant <b>A</b>ngle, the hard disk spins steadily.</p>')}
<h3>Access time = seek + latency + transfer</h3>
${tbl(['Part', 'Time it takes to…'], [
            ['<b>Seek time</b>', 'Move the head to the correct <b>track</b>'],
            ['<b>Latency (rotational) time</b>', 'Wait for the <b>sector</b> to rotate under the head'],
            ['<b>Transfer time</b>', 'Actually move the data between disk and main memory']
          ])}
${an('<p>Playing a song on a vinyl record: moving the needle to the right ring is <b>seek</b>, waiting for the record to spin to the start of the song is <b>latency</b>, and listening is <b>transfer</b>.</p>')}
<p>Disk-scheduling algorithms (below) try to reduce <b>seek time</b>, because head movement is the slowest part.</p>`
        },
        {
          id: 'mgmt', h: 'Disk management: formatting, boot block, bad blocks',
          html: `
${tbl(['Task', 'What it is'], [
            ['<b>Disk formatting</b>', 'Before use, a disk must be divided into sectors the controller can read: <b>physical (low-level) formatting</b>. Each sector gets a <b>header</b> with the sector number and space for an <b>error-correcting code (ECC)</b>.'],
            ['<b>Boot block</b>', 'When powered on or rebooted, the computer needs an initial program: the <b>bootstrap program</b>. It is simple, and it initialises everything from CPU registers to device controllers to memory contents.'],
            ['<b>Bad blocks</b>', 'Disks have moving parts and small tolerances, so they fail. Sometimes the whole disk must be replaced; more often one or more <b>blocks become unreadable/unwritable</b>.']
          ])}`
        },
        {
          id: 'free', h: 'Free-space management',
          html: `
<p>Space from deleted files must be reused, so the system keeps a <b>free-space list</b>. Four ways to implement it:</p>
${tbl(['Method', 'How it works', 'Downside / upside'], [
            ['<b>1. Bit vector (bit map)</b>', 'One bit per block. In this module: <b>free = 0, allocated = 1</b>.', 'The bit map is usually kept in main memory.'],
            ['<b>2. Linked list</b>', 'All free blocks are linked; keep a pointer to the first, each free block points to the next.', 'Not efficient: lists must be walked one by one.'],
            ['<b>3. Grouping</b>', 'The first free block stores the addresses of <b>n</b> free blocks. The first n − 1 are free; the last points to another block with n more addresses.', 'Many free blocks can be found quickly.'],
            ['<b>4. Counting</b>', 'Store the address of the first free block and the <b>count n</b> of contiguous free blocks after it.', 'Each entry = disk address + count. Good when blocks are freed in runs.']
          ])}
${trap('<p>Some textbooks use 1 = free. <b>Your module says free = 0, allocated = 1.</b> Follow the module.</p>')}
<details class="expl" open><summary>Module example: free blocks 2, 3, 4, 5, 8, 9, 10, 11, 12, 13, 17, 18, 25, 26, 27</summary>${demo('bitvec')}</details>`
        },
        {
          id: 'alloc', h: 'Allocation methods: contiguous, linked (FAT), indexed',
          html: `
${tbl(['Method', 'How a file is stored', 'Directory keeps', 'Pros / cons'], [
            ['<b>Contiguous</b>', 'In consecutive blocks: a file of n blocks starting at b uses b, b+1, …, b+n−1', 'Start block and length', 'Simple, fast access; files are hard to grow'],
            ['<b>Linked</b>', 'Blocks scattered anywhere; <b>each block points to the next</b> (last one points to −1)', 'Pointer to first and last block', '<b>No external fragmentation</b>; files can grow; pointers waste space (4 bytes of 512 = <b>0.78%</b>, 320 MB on a 40 GB disk)'],
            ['<b>Indexed</b>', 'All pointers gathered into one <b>index block</b> per file; entry i points to block i', 'Address of the index block', 'Supports <b>direct access</b>, no external fragmentation; <b>more pointer overhead</b>: a whole index block is used even for a tiny file']
          ])}
<h3>File-Allocation Table (FAT)</h3>
<p>An important variation of linked allocation. The FAT has <b>one entry per disk block</b>, indexed by block number. The directory holds the file's first block; that block's FAT entry holds the next block number, and so on until a special <b>end-of-file</b> value. A <b>0</b> entry means the block is <b>free</b>.</p>
<p>Example: a file in blocks <b>217 → 618 → 339</b>. FAT[217] = 618, FAT[618] = 339, FAT[339] = end-of-file.</p>
${an('<p><b>Contiguous</b> = a row of reserved seats. <b>Linked</b> = a treasure hunt where each clue tells you where the next clue is. <b>Indexed</b> = a table of contents listing every page location in one place.</p>')}`
        },
        {
          id: 'sched', h: 'Disk scheduling: the 6 algorithms',
          html: `
<p>Many processes send disk requests, which wait in a queue. The OS reorders them to cut down head movement. You will be asked for the <b>Total Head Movement (THM)</b>: the total number of tracks the head travels.</p>
<div class="callout tip"><span class="ct">How to solve any disk problem</span>
<ol><li>Write the start position of the head and the request list. Note the disk size (e.g. tracks 0 to 199) and the direction if given.</li>
<li>Work out the <b>order</b> the head visits the tracks, using the algorithm's rule.</li>
<li>For each move, subtract: <b>|to − from|</b>.</li>
<li>Add all the moves. That is the THM.</li></ol>
<p>Shortcut for a sweep in one direction: the distance is just (last track − first track), you don't need to add every small step.</p></div>
${demo('symbols:disk')}
<p>Module example: tracks <b>0–199</b>, head at <b>53</b>, queue <b>98, 183, 37, 122, 14, 124, 65, 67</b>.</p>
<h3>1. FCFS</h3>
<p>Serve requests in the order they arrived. Simple, but the head jumps back and forth.</p>
<details class="expl" open><summary>FCFS: 640 tracks</summary>${demo('disk:fcfs:up')}</details>
<h3>2. SSTF (Shortest Seek Time First)</h3>
<p>Always go to the <b>closest</b> request from where the head is now. A big improvement over FCFS, but it can cause <b>starvation</b>: a far request may wait forever if near requests keep arriving. It is <b>not optimal</b>.</p>
<details class="expl" open><summary>SSTF: 236 tracks</summary>${demo('disk:sstf:up')}</details>
<h3>3. SCAN (the elevator algorithm)</h3>
<p>The head moves toward one <b>end of the disk</b>, serving requests on the way, goes all the way to the end, then <b>reverses</b> and serves the rest. Like an elevator going up then down.</p>
<details class="expl" open><summary>SCAN, moving toward track 0: 236 tracks</summary>${demo('disk:scan:down')}</details>
<h3>4. C-SCAN (Circular SCAN)</h3>
<p>Like SCAN, but when it reaches the end it <b>jumps straight back to the other end</b> without serving anything on the way back, then continues in the same direction. It treats the disk as a circle.</p>
<details class="expl" open><summary>C-SCAN, moving up: 382 tracks</summary>${demo('disk:cscan:up')}</details>
${fix('<p>The C-SCAN slide writes "183 − 199 = 16". It should be 199 − 183 = 16. Also note the module <b>counts the return jump</b> (199 → 0 = 199 tracks) in the total. Do the same on your exam.</p>')}
<h3>5. LOOK</h3>
<p>Like SCAN, but the head only goes as far as the <b>last request</b> in each direction (it "looks" before moving), then reverses. It does not go to the end of the disk.</p>
<details class="expl" open><summary>LOOK, moving up: 299 tracks</summary>${demo('disk:look:up')}</details>
${fix('<p>The LOOK slide writes "from 183 to 14 = 183 − 37 = 146" then "from 14 to 37". After reaching 183, LOOK reverses and serves <b>37 first, then 14</b>: 183 → 37 = 146 and 37 → 14 = 23. The total of <b>299</b> is right.</p>')}
<h3>6. C-LOOK</h3>
<p>Like C-SCAN, but it only goes as far as the last request, then <b>jumps to the farthest request on the other side</b> (not to track 0) and continues in the same direction.</p>
<details class="expl" open><summary>C-LOOK, moving up: 322 tracks</summary>${demo('disk:clook:up')}</details>
${tbl(['Algorithm', 'Rule', 'Goes to the disk end?', 'Module answer'], [
            ['<b>FCFS</b>', 'Order of arrival', '—', '640'],
            ['<b>SSTF</b>', 'Closest next', '—', '236'],
            ['<b>SCAN</b>', 'Sweep to the end, reverse', 'Yes', '236 (toward 0)'],
            ['<b>C-SCAN</b>', 'Sweep to the end, jump to the other end, same direction', 'Yes', '382'],
            ['<b>LOOK</b>', 'Sweep to the last request, reverse', 'No', '299'],
            ['<b>C-LOOK</b>', 'Sweep to the last request, jump to the farthest request on the other side', 'No', '322']
          ])}
${memo('<p><b>C-</b> = <b>Circular</b>: always one direction, with a jump back. <b>LOOK</b> = "look first, don\'t go to the wall". <b>SCAN</b> = hits the wall.</p>')}
<ul>
<li><b>SCAN and C-SCAN</b> suit systems with a <b>heavy disk load</b>.</li>
<li>If the queue rarely has more than one request, all algorithms behave the same, so <b>FCFS</b> is fine (it is the simplest).</li>
</ul>
${go('#/solve/disk', 'Practise disk scheduling →')}`
        }
      ],
      summary: [
        'Disk: platters → tracks → sectors; cylinder = same track on all surfaces. Head floats; touching = head crash.',
        'Fixed-head = head per track (fast, expensive); movable-head = one head per surface (slower, cheaper).',
        'Logical block = smallest transfer unit, usually 512 bytes. Floppy 3.5" = 1.44 MB.',
        'CLV (CD/DVD): constant bit density, speed changes. CAV (hard disk/floppy): constant rotation.',
        'Access time = seek (to track) + latency (rotation to sector) + transfer.',
        'Free space: bit vector (free = 0 in the module), linked list, grouping, counting.',
        'Allocation: contiguous (start + length), linked (FAT variant; no external frag), indexed (index block; direct access).',
        'Disk scheduling THM for the module example: FCFS 640, SSTF 236, SCAN 236, C-SCAN 382, LOOK 299, C-LOOK 322.',
        'SSTF can starve requests. SCAN = elevator.'
      ]
    },

    /* ===================================================== MODULE 6 */
    {
      id: 6,
      title: 'Protection and Security',
      short: 'Protection & security',
      kind: 'Memorize',
      weight: 'Medium',
      mins: 45,
      blurb: 'System survivability, kinds of security breaches and attacks, malware, and the defences: antivirus, firewalls, authentication, encryption, passwords.',
      sections: [
        {
          id: 'role', h: 'Start here: the OS and security',
          html: `
<ul>
<li>The OS plays a <b>key role</b> in computer security.</li>
<li>Any weakness at the OS level opens the <b>entire system</b> to attack.</li>
<li>The <b>more complex and powerful</b> the OS, the <b>more likely</b> it has vulnerabilities.</li>
<li>System administrators must arm their OS with every available defence.</li>
</ul>
${an('<p>The OS is the <b>front door and walls of a house</b>. A strong lock on your bedroom (an app) does not help if the front door (the OS) is broken.</p>')}`
        },
        {
          id: 'surv', h: 'System survivability: the 4 key properties',
          html: `
<p><b>System survivability</b> is the ability of a system to fulfil its mission, in a timely manner, <b>in the presence of attacks, failures or accidents</b>.</p>
${tbl(['Property', 'Meaning'], [
            ['<b>Resistance</b>', 'Resisting attacks'],
            ['<b>Recognition</b>', 'Recognising attacks and the damage they cause'],
            ['<b>Recovery</b>', 'Recovering essential services after an attack'],
            ['<b>Adaptation and evolution</b>', 'Adapting and improving defences to lessen future attacks']
          ])}
${memo('<p>"<b>3 R\'s + A</b>": Resist, Recognise, Recover, Adapt.</p>')}
<h3>Levels of protection</h3>
<p>The administrator must judge the risk of intrusion for each computer configuration. That risk depends on the <b>level of connectivity</b>: a single stand-alone computer needs the least protection, a computer on a local network needs more, and a computer connected to the Internet needs the most.</p>
<h3>Backup, recovery and written policies</h3>
<ul>
<li><b>Backup and recovery policies</b> are essential. Many managers use a <b>layered backup schedule</b>, with <b>one set stored off-site</b> for disaster recovery.</li>
<li><b>Written policies and procedures</b> and <b>regular user training</b> are essential.</li>
</ul>
<p>Written security procedures should recommend: frequent password changes · reliable backup procedures · guidelines for loading new software · compliance with software licenses · network safeguards · guidelines for monitoring network activity · rules for terminal access.</p>`
        },
        {
          id: 'breach', h: 'Security breaches: accidental vs intentional',
          html: `
<p>A gap in security can be malicious or not. Intrusions can be due to uneducated users and unauthorised access, purposeful disruption of the system, or be purely accidental (hardware malfunctions, undetected errors in the OS or applications, natural disasters). <b>Malicious or not, a breach severely damages the system's credibility.</b></p>
<h3>Unintentional (accidental) intrusions</h3>
<p>Any breach or change of data that was <b>not a planned intrusion</b>. Examples:</p>
<ul>
<li>Accidental <b>incomplete modification</b> of data: non-synchronised processes access a record and change some, but not all, of its fields.</li>
<li><b>Incorrect storage</b> of data values: the field isn't big enough for the number. <b>FORTRAN</b> replaces the value with <b>asterisks</b>; <b>COBOL truncates</b> the higher-order digits and keeps the rest.</li>
</ul>
<h3>Intentional attacks</h3>
${tbl(['Attack', 'What it is'], [
            ['<b>Denial of service (DoS)</b>', 'A hacker takes over computers via the Internet and makes them <b>flood a target site</b> with requests, so it performs repeated unproductive tasks.'],
            ['<b>Browsing</b>', 'Unauthorised users <b>search through storage directories or files</b> for information they have no right to read.'],
            ['<b>Wire tapping</b>', 'Unauthorised users <b>monitor or modify a user\'s transmission</b>.'],
            ['<b>Repeated trials</b>', 'Getting in by <b>guessing passwords</b> again and again.'],
            ['<b>Trap doors</b>', 'An <b>unspecified, undocumented entry point</b> left by a diagnostician or programmer for future use. Leaves the system open to intrusion.'],
            ['<b>Trash collection</b>', 'Using <b>discarded materials</b> (disks, CDs, printouts) to get into the system.']
          ])}
${tip('<p>Brute-force guessing gets dramatically slower as passwords get <b>longer</b>: each extra letter multiplies the number of possibilities by 26 (for A–Z only). That is why length matters so much.</p>')}`
        },
        {
          id: 'malware', h: 'Malicious software: viruses, worms, Trojans, bombs',
          html: `
${tbl(['Malware', 'What makes it that type'], [
            ['<b>Virus</b>', 'A small program that alters how a computer works <b>without the user\'s permission</b>. Must be <b>self-executing and self-replicating</b>. Usually targets a certain OS; spreads via many applications. Needs a host file.'],
            ['<b>Macro virus</b>', 'Attaches itself to a <b>template</b> (e.g. NORMAL.DOT), which is attached to word-processing documents.'],
            ['<b>File infector virus</b>', 'Attacks a clean file by <b>attaching a small program</b> to it.'],
            ['<b>Worm</b>', 'A program that <b>copies itself across networks</b> on its own, without needing a host file. Consists entirely of malicious code.'],
            ['<b>Trojan horse</b>', 'Malicious code <b>disguised as a useful, legitimate program</b>. Consists entirely of malicious code.'],
            ['<b>Logic bomb</b>', 'A destructive program with a "fuse": set off by a <b>triggering event</b> (a keystroke, connecting to the Internet). Spreads unnoticed through a network.'],
            ['<b>Time bomb</b>', 'A destructive program triggered by a <b>specific time</b> (e.g. a day of the year).'],
            ['<b>Blended threat</b>', '<b>Combines</b> several attack types (virus, worm, Trojan, spyware…) in one program.']
          ])}
${trap('<p><b>Logic bomb vs time bomb</b>: logic = triggered by an <b>event</b>; time = triggered by a <b>date/time</b>. <b>Virus vs worm</b>: a virus needs a host file; a worm spreads by itself over the network.</p>')}`
        },
        {
          id: 'other', h: 'Other attacks: sniffing, spoofing, social engineering, phishing',
          html: `
${tbl(['Attack', 'What it is'], [
            ['<b>Sniffers</b>', 'Programs on networked computers that <b>read data packets</b> passing by, looking for specific information.'],
            ['<b>Spoofing</b>', '<b>Disguising</b> a communication from an unknown source as coming from a <b>known, trusted source</b>. Applies to emails, phone calls, websites (hoax sites).'],
            ['<b>Social engineering</b>', 'Getting information about a real user to learn passwords: looking around their desk for written reminders, trying their login ID as the password, searching logon scripts, phoning friends and co-workers to learn family, pet and hobby names.'],
            ['<b>Phishing</b>', 'Fraudulent <b>email</b> that urges you to act (avoid a penalty, get a reward) so you reveal personal data.'],
            ['<b>Spear-phishing</b>', 'Phishing aimed at a <b>specific organisation\'s employees</b>: narrow and precise, like the tip of a spear.'],
            ['<b>Smishing</b>', 'Phishing by <b>SMS text message</b>.'],
            ['<b>Vishing</b>', 'Phishing by <b>voice mail</b>.'],
            ['<b>Rootkit</b>', 'Programs that give an attacker <b>administrator-level access</b> without the user knowing; full control of the system.'],
            ['<b>Ransomware</b>', 'Malware that <b>disables a computer or phone until a fee (ransom) is paid</b>.']
          ])}
${memo('<p><b>Ph</b>ishing = <b>email</b> · <b>Sm</b>ishing = <b>SM</b>S · <b>V</b>ishing = <b>V</b>oice · <b>Spear</b>-phishing = one target group.</p>')}`
        },
        {
          id: 'defend', h: 'Protection methods',
          html: `
<p>There is <b>no single guaranteed method</b> of protection. Vulnerabilities include file downloads, email exchange, vulnerable firewalls and badly configured Internet connections, so security needs <b>continuous attention</b>. Protection is multifaceted: antivirus software, firewalls, restrictive access and encryption.</p>
<h3>Antivirus software</h3>
<ul>
<li>Can be <b>preventive</b>, <b>diagnostic</b>, or both.</li>
<li><b>Preventive</b> programs may calculate a <b>checksum</b> for each production program.</li>
<li><b>Diagnostic</b> software compares file sizes and looks for replicating instructions or unusual file activity.</li>
<li>It can sometimes <b>remove a virus and leave the file intact</b>, but it <b>cannot repair worms, Trojan horses or blended threats</b>, because they are entirely malicious code (there is no clean file to save).</li>
</ul>
<h3>Firewalls</h3>
<p>Hardware and/or software that protects a system by <b>disguising its IP address</b> from unauthorised users. It <b>sits between the Internet and the network</b>, blocking curious and dangerous outside intrusions. Mechanisms: <b>packet filtering</b> and <b>proxy servers</b>.</p>
<p>Typical firewall tasks: log Internet access · control access by sender/receiver IP · control access by requested service · hide the internal network · verify that virus protection is installed · authenticate requests coming from the Internet.</p>
<h3>Authentication</h3>
<p>Verifying that someone trying to access a system is authorised. <b>Kerberos</b> is a network authentication protocol using <b>secret-key cryptography</b> for client/server apps: the user is authenticated, receives a <b>ticket</b> for the session, and can then talk to the server. <b>No ticket, no access.</b></p>
<h3>Encryption</h3>
<p>The <b>most extreme</b> protection for sensitive data: data is put into a secret code. It is encrypted, transmitted, decrypted, then processed. The sender uses a <b>public key</b>; the receiver needs a <b>private key</b> to decode. Disadvantages: <b>increases system overhead</b>, and the system becomes <b>totally dependent</b> on the encryption process.</p>
<h3>Passwords</h3>
<p>The most basic protection: <b>good passwords</b> and <b>careful user training</b>. A good password is <b>unusual, memorable and changed often</b>. Password files are stored <b>encrypted</b>. <b>Length</b> directly affects how well it survives cracking.</p>
<p>Techniques: at least <b>8 characters</b> with numbers and symbols · a misspelled word or joined bits of phrases · a keyboard pattern · an acronym from a memorable sentence · upper and lower case · <b>never a dictionary word</b>.</p>
<p><b>Dictionary attack</b>: breaking encrypted passwords. Needs a copy of the encrypted password file and the encryption algorithm. Prevention: <b>salting</b> (adding extra random bits to passwords).</p>
<h3>Smart cards and biometrics</h3>
<ul>
<li><b>Smart card</b>: a credit-card-sized device. Requires "<b>something you have and something you know</b>": you type the number shown on the card at that moment, then your secret code. You get in only if both are valid.</li>
<li><b>Biometrics</b>: identifying people by unique <b>biological traits</b> (face, fingerprints, hand measurements, iris/retina, voice). Positively identifies the person; the critical factor is <b>reducing the margin of error</b>.</li>
</ul>`
        }
      ],
      summary: [
        'The OS is key to security; more complex OS = more vulnerabilities.',
        'Survivability: Resistance, Recognition, Recovery, Adaptation.',
        'More connectivity = more protection needed. Layered backups with one set off-site.',
        'Accidental: incomplete modification, wrong field size (FORTRAN → asterisks, COBOL → truncates).',
        'Intentional: DoS, browsing, wire tapping, repeated trials, trap doors, trash collection.',
        'Virus = self-executing + self-replicating; macro virus (NORMAL.DOT); logic bomb = event; time bomb = date; blended = combination.',
        'Phishing = email, spear = targeted organisation, smishing = SMS, vishing = voice mail. Rootkit = admin access; ransomware = pay to unlock.',
        'Antivirus can\'t repair worms/Trojans/blended threats. Firewall = packet filtering + proxy servers.',
        'Kerberos = tickets, secret-key crypto. Encryption = public key to send, private key to read. Salting stops dictionary attacks. Smart card = have + know.'
      ]
    }
  ];

  window.STUDY_PLAN = [
    { when: 'Step 1', what: 'Module 1 lesson, then its flashcards. Easy warm-up, builds the vocabulary for everything else.', href: '#/m/1' },
    { when: 'Step 2', what: 'Module 2 lesson. Solve FCFS → SJF → Priority → SRTF → RR in the solver until each answer matches.', href: '#/m/2' },
    { when: 'Step 3', what: 'Module 3 lesson. Practise first-fit/best-fit, fragmentation and paging translation.', href: '#/m/3' },
    { when: 'Step 4', what: 'Module 4 lesson. Do FIFO, Optimal and LRU grids by hand, then check them in the solver.', href: '#/m/4' },
    { when: 'Step 5', what: 'Module 5 lesson. Do all 6 disk algorithms on the example, then a few random ones.', href: '#/m/5' },
    { when: 'Step 6', what: 'Module 6 lesson and flashcards. Lots of look-alike terms: use the memory tricks.', href: '#/m/6' },
    { when: 'Step 7', what: 'Take the mock exam. Retry everything in "My mistakes". Repeat until you score 85%+.', href: '#/mock' }
  ];
})();
