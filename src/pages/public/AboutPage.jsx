import { Link } from "react-router-dom";
import { 
  FaLinkedin, 
  FaTwitter, 
  FaGithub, 
  FaRocket, 
  FaUsers, 
  FaChartLine, 
  FaShieldAlt,
  FaHandshake,
  FaAward,
  FaGlobe,
  FaLightbulb,
  FaCheckCircle,
  FaBuilding
} from "react-icons/fa";

export default function AboutPage() {
  // Team members data
  const teamMembers = [
    {
      id: 1,
      name: "Sarah Chen",
      role: "CEO & Founder",
      bio: "Former HR Director with 15+ years in talent acquisition. Passionate about connecting talent with opportunity.",
      image: "https://images.unsplash.com/photo-1580489944761-15a19d654956?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
      linkedin: "#",
      twitter: "#"
    },
    {
      id: 2,
      name: "Michael Rodriguez",
      role: "CTO",
      bio: "Tech visionary with expertise in AI and machine learning. Built scalable platforms for Fortune 500 companies.",
      image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
      linkedin: "#",
      github: "#"
    },
    {
      id: 3,
      name: "Jessica Williams",
      role: "Product Director",
      bio: "UX specialist focused on creating intuitive career development tools. Leads product innovation and user experience.",
      image: "https://images.unsplash.com/photo-1494790108755-2616b612b786?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
      linkedin: "#",
      twitter: "#"
    },
    {
      id: 4,
      name: "David Kim",
      role: "Lead Developer",
      bio: "Full-stack developer specializing in modern web technologies. Ensures platform reliability and performance.",
      image: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
      linkedin: "#",
      github: "#"
    },
    {
      id: 5,
      name: "Amara Singh",
      role: "Head of Partnerships",
      bio: "Established relationships with 1000+ companies worldwide. Focuses on expanding our employer network.",
      image: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
      linkedin: "#",
      twitter: "#"
    }
  ];

  // Company values
  const values = [
    {
      icon: <FaHandshake className="text-3xl" />,
      title: "Integrity",
      description: "We believe in transparent, honest relationships with both job seekers and employers."
    },
    {
      icon: <FaRocket className="text-3xl" />,
      title: "Innovation",
      description: "Continuously improving our platform with cutting-edge technology."
    },
    {
      icon: <FaUsers className="text-3xl" />,
      title: "Inclusivity",
      description: "Creating equal opportunities for professionals from all backgrounds and experiences."
    },
    {
      icon: <FaChartLine className="text-3xl" />,
      title: "Growth",
      description: "Focused on helping professionals achieve their career goals and reach their full potential."
    }
  ];

  // Milestones
  const milestones = [
    { year: "2020", event: "Jobsite Founded" },
    { year: "2021", event: "Reached 10,000 Users" },
    { year: "2022", event: "Launched AI Matching" },
    { year: "2023", event: "Expanded Globally" },
    { year: "2024", event: "500+ Partner Companies" }
  ];

  return (
    <div className="min-h-screen bg-white text-gray-800">
      {/* Hero Section */}
      <section className="bg-linear-to-br from-blue-500 to-sky-500 text-white py-20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6">
              Transforming Careers, Connecting Talent
            </h1>
            <p className="text-xl text-blue-100 mb-10">
              Jobsite is more than a job board—we're a career growth platform designed to 
              connect exceptional talent with meaningful opportunities.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Link 
                to="/public-jobs" 
                className="bg-white text-blue-700 px-8 py-3 rounded-lg font-semibold hover:bg-sky-50 hover:text-sky-600 hover:shadow-lg hover:scale-105 
                       transition-all duration-300 shadow-md"
              >
                Explore Opportunities
              </Link>
              
            </div>
          </div>
        </div>
      </section>

      {/* Our Mission */}
      <section className="py-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-6xl mx-auto">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              <div>
                <h2 className="text-3xl font-bold text-blue-900 mb-6">Our Mission</h2>
                <p className="text-gray-600 mb-6">
                  At Jobsite, we believe that finding the right career opportunity should be 
                  a transformative experience, not just a transaction. Our mission is to 
                  democratize access to meaningful employment by leveraging technology to 
                  create genuine connections between talent and opportunity.
                </p>
                <p className="text-gray-600 mb-8">
                   Our platform is designed to empower job seekers 
                  at every stage of their career journey, while providing employers with the 
                  tools they need to build diverse, high-performing teams.
                </p>
                
              </div>
              
              <div className="bg-linear-to-br from-blue-50 to-sky-50 rounded-2xl p-8 shadow-lg">
                <h3 className="text-2xl font-bold text-blue-900 mb-6">What Sets Us Apart</h3>
                <div className="space-y-6">
                  
                  <div className="flex items-start space-x-4">
                    <div className="h-12 w-12 rounded-xl bg-blue-100 flex items-center justify-center text-blue-600">
                      <FaShieldAlt />
                    </div>
                    <div>
                      <h4 className="font-semibold text-blue-900 mb-2">Verified Opportunities</h4>
                      <p className="text-gray-600">Every job listing is vetted to ensure quality and legitimacy.</p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-4">
                    <div className="h-12 w-12 rounded-xl bg-blue-100 flex items-center justify-center text-blue-600">
                      <FaGlobe />
                    </div>
                    <div>
                      <h4 className="font-semibold text-blue-900 mb-2">Global Reach</h4>
                      <p className="text-gray-600">Connect with opportunities worldwide, including remote positions.</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Our Values */}
      <section className="py-16 bg-blue-50/50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-blue-900 mb-4">Our Core Values</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              These principles guide everything we do at Jobsite, from platform development 
              to customer support.
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {values.map((value, index) => (
              <div key={index} className="bg-white rounded-xl p-8 shadow-sm border border-gray-100 hover:shadow-md transition">
                <div className="h-16 w-16 rounded-xl bg-linear-to-r from-blue-500 to-sky-400 flex items-center justify-center text-white mb-6">
                  {value.icon}
                </div>
                <h3 className="text-xl font-bold text-blue-900 mb-3">{value.title}</h3>
                <p className="text-gray-600">{value.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      

      
    </div>
  );
}