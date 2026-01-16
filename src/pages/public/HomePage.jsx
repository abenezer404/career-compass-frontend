import "../../index.css";
import TypingHeading from "./TypingHeading.jsx";
import {
  FaSearch,
  FaBuilding,
  FaMapMarkerAlt,
  FaBriefcase,
  FaArrowRight,
  FaStar,
  FaClock,
  FaUsers,
  FaChartLine,
  FaShieldAlt,
  FaGlobe,
} from "react-icons/fa";
import { Link } from "react-router-dom";

export default function HomePage() {
  // Benefit features data
  const features = [
    {
      icon: <FaSearch className="text-2xl" />,
      title: "Smart Search",
      description:
        "Advanced filters and AI-powered matching to find your perfect role.",
    },
    {
      icon: <FaBuilding className="text-2xl" />,
      title: "Top Companies",
      description:
        "Connect directly with hiring managers from leading organizations.",
    },
    {
      icon: <FaMapMarkerAlt className="text-2xl" />,
      title: "Global Opportunities",
      description: "Local and remote positions from companies worldwide.",
    },
    {
      icon: <FaBriefcase className="text-2xl" />,
      title: "Career Guidance",
      description: "Resources and tools to advance your professional journey.",
    },
  ];

  // Success stories
  const successStories = [
    {
      name: "Sarah Johnson",
      role: "Product Manager",
      company: "TechCorp",
      story: "Found my dream role in 2 weeks",
      image: "https://randomuser.me/api/portraits/women/32.jpg",
    },
    {
      name: "Michael Chen",
      role: "Senior Developer",
      company: "InnovateLabs",
      story: "30% salary increase after switching",
      image: "https://randomuser.me/api/portraits/men/75.jpg",
    },
    {
      name: "Emma Davis",
      role: "UX Designer",
      company: "DesignStudio",
      story: "Landed remote position from abroad",
      image: "https://randomuser.me/api/portraits/women/65.jpg",
    },
  ];

  // Platform features
  const platformFeatures = [
    {
      icon: <FaShieldAlt className="text-2xl" />,
      title: "Secure Platform",
      description: "Your data is protected with enterprise-grade security.",
      color: "from-green-500 to-emerald-400",
    },
    {
      icon: <FaGlobe className="text-2xl" />,
      title: "Global Network",
      description: "Access opportunities from companies around the world.",
      color: "from-blue-500 to-sky-400",
    },
    {
      icon: <FaChartLine className="text-2xl" />,
      title: "Career Analytics",
      description: "Track your progress with detailed insights and metrics.",
      color: "from-purple-500 to-pink-400",
    },
  ];

  return (
    <div className="min-h-screen bg-white text-gray-800">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-linear-to-br from-blue-50/50 to-white">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <TypingHeading />
              <p className="mt-6 text-lg text-gray-600 max-w-lg">
                Connect with opportunities that match your skills and ambitions.
                Jobsite partners with thousands of companies to help
                professionals take the next step in their careers.
              </p>

              {/* Search Bar */}
              <div className="mt-10 bg-white rounded-xl shadow-lg p-2 border border-gray-100">
                <div className="flex flex-col md:flex-row gap-2">
                  <Link
                    to="/register"
                    className="bg-linear-to-r from-blue-500 to-sky-500 text-white px-8 py-4 rounded-lg font-semibold hover:opacity-90 transition flex items-center justify-center space-x-2 shadow-md"
                  >
                    <span>Explore Opportunities</span>
                    <FaArrowRight />
                  </Link>
                </div>
              </div>
            </div>

            {/* Hero Image */}
            <div className="relative">
              <div className="relative rounded-2xl overflow-hidden shadow-2xl">
                <img
                  src="https://media.istockphoto.com/id/2191724455/photo/businessman-standing-on-stairs-looking-at-city-with-upward-arrow.jpg?s=1024x1024&w=is&k=20&c=E95QCwl58vEA3u-8iK7fZpIjaR3ZsDQokHa4XUooS7Q="
                  alt="Professional achieving career growth"
                  className="w-full h-64 md:h-96 object-cover"
                />
                <div className="absolute inset-0 bg-linear-to-t from-blue-900/30 to-transparent"></div>
              </div>

              {/* Floating Card */}
              <div className="absolute -bottom-6 -left-6 bg-white rounded-xl p-6 shadow-xl max-w-xs">
                <div className="flex items-center space-x-3">
                  <div className="h-12 w-12 rounded-lg bg-blue-50 flex items-center justify-center">
                    <FaBriefcase className="text-blue-500 text-xl" />
                  </div>
                  <div>
                    <p className="font-semibold">Career Growth</p>
                    <p className="text-sm text-gray-600">
                      Professional development paths
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-blue-50/30">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-blue-900">
              Why Choose CAREER COMPASS?
            </h2>
            <p className="mt-4 text-gray-600 max-w-2xl mx-auto">
              Our platform is designed to streamline your career search and
              connect you with meaningful opportunities that align with your
              goals.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div
                key={index}
                className="bg-white p-8 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow hover:border-blue-100 group"
              >
                <div className="h-14 w-14 rounded-xl bg-linear-to-br from-blue-50 to-sky-50 flex items-center justify-center text-blue-500 mb-6 group-hover:from-blue-100 group-hover:to-sky-100 transition">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-semibold text-blue-900 mb-3">
                  {feature.title}
                </h3>
                <p className="text-gray-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Platform Features */}
      <section className="py-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-blue-900">
              Powerful Career Platform
            </h2>
            <p className="mt-4 text-gray-600 max-w-2xl mx-auto">
              Built with cutting-edge technology to support your career journey
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {platformFeatures.map((feature, index) => (
              <div
                key={index}
                className="bg-gradient-to-br from-white to-blue-50 rounded-2xl p-8 shadow-lg 
                     hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 
                     group cursor-pointer border border-transparent hover:border-sky-200"
              >
                <div
                  className={`h-16 w-16 rounded-xl bg-gradient-to-r from-sky-400 to-sky-600 
                       flex items-center justify-center text-white mb-6 
                       group-hover:scale-110 group-hover:rotate-3 
                       transition-transform duration-300
                       ${
                         index === 0
                           ? "group-hover:shadow-lg group-hover:shadow-sky-300"
                           : ""
                       }
                       ${
                         index === 1
                           ? "group-hover:shadow-lg group-hover:shadow-sky-400"
                           : ""
                       }
                       ${
                         index === 2
                           ? "group-hover:shadow-lg group-hover:shadow-sky-500"
                           : ""
                       }`}
                >
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold text-blue-900 mb-3 group-hover:text-sky-600 transition-colors duration-300">
                  {feature.title}
                </h3>
                <p className="text-gray-600 group-hover:text-gray-700 transition-colors duration-300">
                  {feature.description}
                </p>

                {/* Optional: Add a subtle indicator bar */}
                <div
                  className="mt-6 h-1 w-0 bg-gradient-to-r from-sky-400 to-sky-600 
                          group-hover:w-full transition-all duration-500 rounded-full"
                ></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Career Growth Section */}
      <section className="py-16 bg-gradient-to-br from-sky-600 via-sky-500 to-blue-500 text-white">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold drop-shadow-lg">
                Elevate Your Professional Journey
              </h2>
              <p className="mt-6 text-sky-50">
                Success in business is often visualized as a staircase, where
                each step represents a new achievement or milestone. At Career
                Compass, we provide the tools and opportunities to help you
                climb your own career staircase with confidence.
              </p>

              <div className="mt-8 grid sm:grid-cols-2 gap-6">
                <div className="flex items-center space-x-3 group">
                  <div
                    className="h-10 w-10 rounded-full bg-sky-400/50 backdrop-blur-sm flex items-center justify-center 
                            group-hover:bg-white group-hover:text-sky-600 transition-all duration-300
                            border border-sky-300/30 group-hover:scale-110"
                  >
                    <span className="font-bold">1</span>
                  </div>
                  <span className="font-medium group-hover:translate-x-1 transition-transform duration-300">
                    Skill Assessment
                  </span>
                </div>
                <div className="flex items-center space-x-3 group">
                  <div
                    className="h-10 w-10 rounded-full bg-sky-400/50 backdrop-blur-sm flex items-center justify-center 
                            group-hover:bg-white group-hover:text-sky-600 transition-all duration-300
                            border border-sky-300/30 group-hover:scale-110"
                  >
                    <span className="font-bold">2</span>
                  </div>
                  <span className="font-medium group-hover:translate-x-1 transition-transform duration-300">
                    Career Planning
                  </span>
                </div>
                <div className="flex items-center space-x-3 group">
                  <div
                    className="h-10 w-10 rounded-full bg-sky-400/50 backdrop-blur-sm flex items-center justify-center 
                            group-hover:bg-white group-hover:text-sky-600 transition-all duration-300
                            border border-sky-300/30 group-hover:scale-110"
                  >
                    <span className="font-bold">3</span>
                  </div>
                  <span className="font-medium group-hover:translate-x-1 transition-transform duration-300">
                    Opportunity Matching
                  </span>
                </div>
                <div className="flex items-center space-x-3 group">
                  <div
                    className="h-10 w-10 rounded-full bg-sky-400/50 backdrop-blur-sm flex items-center justify-center 
                            group-hover:bg-white group-hover:text-sky-600 transition-all duration-300
                            border border-sky-300/30 group-hover:scale-110"
                  >
                    <span className="font-bold">4</span>
                  </div>
                  <span className="font-medium group-hover:translate-x-1 transition-transform duration-300">
                    Professional Growth
                  </span>
                </div>
              </div>

              <div className="mt-10 flex flex-wrap justify-center">
                <Link
                  to="/register"
                  className="bg-transparent border-2 border-white text-white px-6 py-3 rounded-lg font-semibold 
                       hover:bg-white hover:text-sky-600 hover:shadow-lg hover:scale-105 
                       transition-all duration-300"
                >
                  Build Your CV
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-4">
                <div className="rounded-xl overflow-hidden shadow-lg hover:shadow-sky-400/50 transition-shadow duration-300">
                  <img
                    src="https://media.istockphoto.com/id/994786356/photo/double-exposure-of-a-businessman-and-stairs-success-of-business-concept.jpg?s=1024x1024&w=is&k=20&c=6Dn16Z7qNfMGFCr1bLevlM4I5MES4StydpTLRjoiiaQ="
                    alt="Career progression staircase"
                    className="w-full h-48 md:h-56 object-cover hover:scale-105 transition duration-300"
                  />
                </div>
                <div className="rounded-xl overflow-hidden shadow-lg hover:shadow-sky-400/50 transition-shadow duration-300">
                  <img
                    src="https://media.istockphoto.com/id/1125464834/photo/career-development-and-promotion-concept.jpg?s=1024x1024&w=is&k=20&c=eQ0wO5Y-YskDYYoU9uL2aZtBT2Ay6yWf3jmgjPhfwYw="
                    alt="Professional development"
                    className="w-full h-48 md:h-56 object-cover hover:scale-105 transition duration-300"
                  />
                </div>
              </div>
              <div className="pt-8">
                <div className="rounded-xl overflow-hidden shadow-lg hover:shadow-sky-400/50 transition-shadow duration-300">
                  <img
                    src="https://media.istockphoto.com/id/1127687320/photo/growth-of-business-concept-challenge-of-business-business-person.jpg?s=1024x1024&w=is&k=20&c=p_aTwVgmH1A0yFmwmq26U1C2SRYHfcZF0gUVeDEKNXM="
                    alt="Business growth concept"
                    className="w-full h-64 md:h-112 object-cover hover:scale-105 transition duration-300"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
