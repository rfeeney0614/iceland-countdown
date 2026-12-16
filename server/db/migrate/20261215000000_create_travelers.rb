class CreateTravelers < ActiveRecord::Migration[7.2]
  def change
    create_table :travelers do |t|
      t.string :name, null: false
      t.string :city, null: false
      t.float :latitude, null: false
      t.float :longitude, null: false

      t.timestamps
    end
  end
end
