import { Mail, Github, Twitter, Linkedin } from 'lucide-react';

export default function AboutMe() {
  return (
    <section
      id="about"
      className="min-h-screen bg-[#0A0A0A] text-white flex flex-col items-center justify-center px-4 py-20"
      data-aos="fade-up"
    >
      <div className="w-full max-w-6xl grid grid-cols-1 md:grid-cols-3 gap-10 mt-10">
        {/* Left Profile Card */}
        <div
          className="bg-[#101010] border border-neutral-800 rounded-2xl p-6 flex flex-col items-center shadow-lg mt-6"
          data-aos="zoom-in"
        >
          <img
            src="/assets/image3.jpeg"
            alt="Profile"
            className="rounded-xl mb-6 w-full object-cover"
          />
          <h2 className="text-xl font-semibold font-synonym">Aditya Raj</h2>
          <p className="text-[#00DC82] mb-4 font-outfit">
            Full Stack Developer
          </p>

          {/* Tech Stack */}
          <div className="flex flex-wrap gap-2 mb-4 justify-center font-supreme">
            {[
              'Java',
              'JavaScript',
              'TypeScript',
              'React',
              'Next.js',
              'Node.js',
              'Express.js',
              'MongoDB',
              'MySQL',
              'PostgreSQL',
              'SQL',
              'REST APIs',
              'Tailwind CSS',
            ].map((tag) => (
              <span
                key={tag}
                className="bg-[#222] text-sm px-3 py-1 rounded-full text-[#00DC82]"
              >
                {tag}
              </span>
            ))}
          </div>

          {/* Contact Links */}
          <div className="flex flex-col gap-2 text-sm w-full">
            <a
              href="mailto:adityaraj3458@gmail.com"
              className="flex items-center gap-2 hover:text-[#00DC82] font-satoshi"
            >
              <Mail size={16} /> adityaraj3458@gmail.com
            </a>
            <a
              href="https://github.com/Adityaa024"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 hover:text-[#00DC82] font-satoshi"
            >
              <Github size={16} /> github.com/Adityaa024
            </a>
            <a
              href="https://www.linkedin.com/in/aditya-raj-a222902a3/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 hover:text-[#00DC82] font-satoshi"
            >
              <Linkedin size={16} /> linkedin.com/in/aditya-raj
            </a>
          </div>
        </div>

        {/* Right About Me Section */}
        <div className="md:col-span-2 flex flex-col gap-8 mt-6" data-aos="fade-up">
          <h1 className="text-6xl font-bold font-excon md:text-7xl mb-4">
            About <span className="text-[#00DC82]">Me</span>
          </h1>

          <p className="text-gray-400 font-satoshi text-xl leading-relaxed">
            I’m a <span className="text-white font-bold">Computer Science Engineering student</span> and
            a <span className="text-white font-bold">Full Stack Developer</span> passionate about
            building scalable, real-world web applications with clean UI and reliable backend
            systems.
          </p>

          <p className="text-gray-400 font-satoshi text-xl leading-relaxed">
            I have hands-on experience with{' '}
            <span className="text-white font-bold">
              React, Next.js, TypeScript, Node.js, Express, MongoDB, and SQL-based databases
            </span>
            . I’m comfortable designing RESTful APIs, managing backend logic, and working with
            both relational (MySQL, PostgreSQL) and non-relational databases.
          </p>

          <p className="text-gray-400 font-satoshi text-xl leading-relaxed">
            Along with development, I have a strong foundation in{' '}
            <span className="text-white font-bold">
              Data Structures, OOP, DBMS, and Operating Systems
            </span>
            . I enjoy solving problems, participating in hackathons, and continuously improving
            my skills by building meaningful projects.
          </p>

          {/* Education */}
          <div>
            <h2 className="text-3xl font-bold mb-3 font-synonym">Education</h2>
            <ul className="space-y-2">
              <li>
                <strong className="text-[#949494] font-outfit">
                  Bachelor of Technology (Computer Science Engineering)
                </strong>
                <br />
                <div className="font-satoshi text-gray-400">
                  SRM Institute of Science & Technology, Ghaziabad{' '}
                  <span className="text-[#00DC82] font-satoshi">
                    ( 2023 – Present )
                  </span>
                </div>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
