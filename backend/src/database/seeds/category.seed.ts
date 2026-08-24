import { Seeder } from 'typeorm-extension';
import { DataSource } from 'typeorm';
import { Category } from '../../categories/entities/category.entity';

export default class CategorySeeder implements Seeder {
  public async run(dataSource: DataSource): Promise<any> {
    const repository = dataSource.getRepository(Category);

    const categoryTree = [
      {
        name: 'Electronics',
        slug: 'electronics',
        description: 'Gadgets, devices, and computing essentials.',
        isActive: true,
        subcategories: [
          { name: 'Smartphones & Tablets', slug: 'smartphones-and-tablets', description: 'Latest mobile devices.' },
          { name: 'Laptops & Computers', slug: 'laptops-and-computers', description: 'Workstations and gaming rigs.' },
          { name: 'Audio Equipment', slug: 'audio-equipment', description: 'Headphones, speakers, and amplifiers.' },
        ],
      },
      {
        name: 'Fashion & Apparel',
        slug: 'fashion-and-apparel',
        description: 'Clothing, footwear, and accessories.',
        isActive: true,
        subcategories: [
          { name: 'Mens Clothing', slug: 'mens-clothing', description: 'Shirts, trousers, and jackets.' },
          { name: 'Womens Clothing', slug: 'womens-clothing', description: 'Dresses, tops, and skirts.' },
          { name: 'Footwear', slug: 'footwear', description: 'Shoes, sneakers, and boots.' },
        ],
      },
      {
        name: 'Home & Kitchen',
        slug: 'home-and-kitchen',
        description: 'Furniture, appliances, and decor items.',
        isActive: true,
        subcategories: [
          { name: 'Furniture', slug: 'furniture', description: 'Sofas, beds, and dining sets.' },
          { name: 'Kitchen Appliances', slug: 'kitchen-appliances', description: 'Blenders, ovens, and coffee makers.' },
        ],
      },
      {
        name: 'Sports & Outdoors',
        slug: 'sports-and-outdoors',
        description: 'Equipment and gear for outdoor activities.',
        isActive: true,
        subcategories: [
          { name: 'Fitness Equipment', slug: 'fitness-equipment', description: 'Treadmills, weights, and yoga mats.' },
          { name: 'Outdoor Gear', slug: 'outdoor-gear', description: 'Camping, hiking, and adventure gear.' },
        ],
      },
      {
        name: 'Food & Beverages',
        slug: 'food-and-beverages',
        description: 'Groceries, snacks, and drinks.',
        isActive: true,
        subcategories: [
          { name: 'Snacks & Confectionery', slug: 'snacks-and-confectionery', description: 'Chocolates, chips, and candies.' },
          { name: 'Beverages', slug: 'beverages', description: 'Juices, soft drinks, and teas.' },
        ],
      },
      {
        name: 'Health & Personal Care',
        slug: 'health-and-personal-care',
        description: 'Wellness products and personal hygiene items.',
        isActive: true,
        subcategories: [
          { name: 'Vitamins & Supplements', slug: 'vitamins-and-supplements', description: 'Health boosters and dietary supplements.' },
          { name: 'Personal Care', slug: 'personal-care', description: 'Skincare, haircare, and oral care products.' },
        ],
      },
      {
        name: 'Books & Stationery',
        slug: 'books-and-stationery',
        description: 'Reading materials and office supplies.',
        isActive: true,
        subcategories: [
          { name: 'Books', slug: 'books', description: 'Fiction, non-fiction, and educational books.' },
          { name: 'Stationery', slug: 'stationery', description: 'Pens, notebooks, and office essentials.' },
        ],
      },
      {
        name: 'Toys & Games',
        slug: 'toys-and-games',
        description: 'Entertainment for kids and adults.',
        isActive: true,
        subcategories: [
          { name: 'Action Figures & Dolls', slug: 'action-figures-and-dolls', description: 'Collectibles and play figures.' },
          { name: 'Board Games & Puzzles', slug: 'board-games-and-puzzles', description: 'Family games and brain teasers.' },
        ],
      },
      {
        name: 'Automotive & Industrial',
        slug: 'automotive-and-industrial',
        description: 'Vehicle parts, tools, and industrial equipment.',
        isActive: true,
        subcategories: [
          { name: 'Car Accessories', slug: 'car-accessories', description: 'Interior and exterior car add-ons.' },
          { name: 'Industrial Tools', slug: 'industrial-tools', description: 'Machinery and workshop tools.' },
        ],
      },
      {
        name: 'Travel & Experiences',
        slug: 'travel-and-experiences',
        description: 'Vacation packages, tours, and experiences.',
        isActive: true,
        subcategories: [
          { name: 'Travel Packages', slug: 'travel-packages', description: 'All-inclusive travel deals.' },
          { name: 'Local Experiences', slug: 'local-experiences', description: 'Cultural and adventure activities.' },
        ],
      },
      {
        name: 'Furniture & Home Decor',
        slug: 'furniture-and-home-decor',
        description: 'Home furnishings and decorative items.',
        isActive: true,
        subcategories: [
          { name: 'Living Room Furniture', slug: 'living-room-furniture', description: 'Sofas, coffee tables, and TV units.' },
          { name: 'Home Decor', slug: 'home-decor', description: 'Wall art, lighting, and decorative pieces.' },
        ],
      },
      
    ];

    for (const parentData of categoryTree) {
      // 1. Check if the parent category already exists via slug to prevent duplicates
      let parentCategory = await repository.findOneBy({ slug: parentData.slug });

      if (!parentCategory) {
        // Create parent object
        const newParent = repository.create({
          name: parentData.name,
          slug: parentData.slug,
          description: parentData.description,
          isActive: parentData.isActive,
        });
        
        parentCategory = await repository.save(newParent);
      }

      // 2. Loop and seed the subcategories mapped to this specific parent ID
      if (parentData.subcategories && parentData.subcategories.length > 0) {
        for (const subData of parentData.subcategories) {
          const subCategoryExists = await repository.findOneBy({ slug: subData.slug });

          if (!subCategoryExists) {
            const newSub = repository.create({
              name: subData.name,
              slug: subData.slug,
              description: subData.description,
              parentId: parentCategory.id, // Links self-referencing relation
              isActive: true,
            });

            await repository.save(newSub);
          }
        }
      }
    }
  }
}
