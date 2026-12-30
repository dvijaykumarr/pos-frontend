import { ShoppingBag, Building2, Carrot, Zap, Store, ShoppingCart, Briefcase, Coffee } from 'lucide-react'
import React from 'react'

const TrustedLogos = () => {
  return (
    <section className="py-16 bg-muted/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-2">
              Trusted by leading retailers across India
            </h2>
            <p className="text-muted-foreground">Join thousands of successful businesses using our POS system</p>
          </div>
          
          {/* Logos Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8 items-center">
            {[
              { name: 'SuperMart', icon: <Building2 className="w-6 h-6" /> },
              { name: 'Fresh Grocery', icon: <Carrot className="w-6 h-6" /> },
              { name: 'City Mall', icon: <ShoppingBag className="w-6 h-6" /> },
              { name: 'Express Retail', icon: <Zap className="w-6 h-6" /> },
              { name: 'Metro Stores', icon: <Store className="w-6 h-6" /> },
              { name: 'Quick Mart', icon: <ShoppingCart className="w-6 h-6" /> },
              { name: 'Business Hub', icon: <Briefcase className="w-6 h-6" /> },
              { name: 'Café Chain', icon: <Coffee className="w-6 h-6" /> }
            ].map((brand) => (
              <div key={brand.name} className="group">
                <div className="h-20 bg-card rounded-xl border border-emerald-200/80 dark:border-emerald-900/60 shadow-md shadow-emerald-100/60 dark:shadow-none hover:border-primary/50 hover:shadow-lg transition-all duration-300 transform hover:scale-105 flex items-center justify-center gap-3 p-4">
                  <div className="w-10 h-10 bg-gradient-to-br from-primary to-emerald-600 rounded-lg flex items-center justify-center shadow-sm">
                    <div className="text-primary-foreground">
                      {brand.icon}
                    </div>
                  </div>
                  <span className="font-bold text-sm text-primary group-hover:scale-105 transition-transform duration-200">
                    {brand.name}
                  </span>
                </div>
              </div>
            ))}
          </div>
          
          {/* Stats Section */}
          <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            {[
              { number: '5,000+', label: 'Active Users' },
              { number: '₹100M+', label: 'Monthly Sales' },
              { number: '25+', label: 'States Covered' },
              { number: '99.9%', label: 'Uptime' }
            ].map((stat, index) => (
              <div key={index} className="bg-card/80 backdrop-blur-sm rounded-xl p-6 shadow-lg hover:shadow-xl transition-shadow border">
                <div className="text-3xl font-bold text-primary mb-2">{stat.number}</div>
                <div className="text-muted-foreground">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>
  )
}

export default TrustedLogos