import React from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faShieldHalved,
  faHandshake,
  faHeadset,
  faTruck,
} from "@fortawesome/free-solid-svg-icons";

function About() {
  const features = [
    {
      icon: faShieldHalved,
      title: "Secure Shopping",
      description: "Your security is our top priority with secure payment systems and data protection."
    },
    {
      icon: faHandshake,
      title: "Quality Guarantee",
      description: "We stand behind our products with satisfaction guarantee and easy returns."
    },
    {
      icon: faHeadset,
      title: "24/7 Support",
      description: "Our customer service team is available around the clock to assist you."
    },
    {
      icon: faTruck,
      title: "Fast Delivery",
      description: "Quick and reliable shipping to get your products to you as soon as possible."
    }
  ];

  const teamMembers = [
    {
      name: "John Smith",
      position: "CEO & Founder",
      image: "https://images.unsplash.com/photo-1560250097-0b93528c311a?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=256&q=80",
    },
    {
      name: "Sarah Johnson",
      position: "Head of Technology",
      image: "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=256&q=80",
    },
    {
      name: "Michael Chen",
      position: "Product Manager",
      image: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=256&q=80",
    },
    {
      name: "Emily Brown",
      position: "Customer Success",
      image: "https://images.unsplash.com/photo-1580489944761-15a19d654956?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=256&q=80",
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50 py-20">
      {/* Hero Section */}
      <div className="container mx-auto px-4 pt-16">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h1 className="text-4xl font-bold text-gray-900 mb-6">About HappyShop</h1>
          <p className="text-lg text-gray-600 mb-8">
            Welcome to HappyShop, your trusted destination for quality electronics. 
            Since 2020, we've been committed to providing our customers with the best 
            shopping experience and cutting-edge technology products.
          </p>
        </div>

        {/* Mission Section */}
        <div className="bg-white rounded-2xl shadow-lg p-8 mb-16">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-3xl font-bold text-gray-900 mb-6">Our Mission</h2>
            <p className="text-lg text-gray-600">
              To provide our customers with the highest quality electronics and exceptional 
              service, making technology accessible and shopping enjoyable for everyone. 
              We strive to stay at the forefront of innovation while maintaining our 
              commitment to customer satisfaction and environmental responsibility.
            </p>
          </div>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-16">
          {features.map((feature, index) => (
            <div key={index} className="bg-white rounded-xl shadow-md p-6 text-center hover:shadow-lg transition-shadow duration-300">
              <FontAwesomeIcon 
                icon={feature.icon} 
                className="text-4xl text-blue-600 mb-4"
              />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">{feature.title}</h3>
              <p className="text-gray-600">{feature.description}</p>
            </div>
          ))}
        </div>

        {/* Team Section */}
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-900 mb-6">Meet Our Team</h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto mb-12">
            Our dedicated team of professionals works tirelessly to bring you the 
            best shopping experience and customer service.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {teamMembers.map((member, index) => (
              <div key={index} className="bg-white rounded-xl shadow-md overflow-hidden group hover:shadow-lg transition-shadow duration-300">
                <div className="aspect-w-1 aspect-h-1">
                  <img
                    src={member.image}
                    alt={member.name}
                    className="w-full h-64 object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="p-6">
                  <h3 className="text-xl font-semibold text-gray-900 mb-1">{member.name}</h3>
                  <p className="text-gray-600">{member.position}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Values Section */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-800 rounded-2xl shadow-lg p-8 text-white">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-3xl font-bold mb-6">Our Values</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div>
                <h3 className="text-xl font-semibold mb-2">Innovation</h3>
                <p>Staying ahead with the latest technology and trends</p>
              </div>
              <div>
                <h3 className="text-xl font-semibold mb-2">Integrity</h3>
                <p>Building trust through honest business practices</p>
              </div>
              <div>
                <h3 className="text-xl font-semibold mb-2">Customer Focus</h3>
                <p>Putting our customers' needs first in everything we do</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default About;
