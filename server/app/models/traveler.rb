class Traveler < ApplicationRecord
  before_validation :strip_text

  validates :name, presence: true, length: { maximum: 80 }
  validates :city, presence: true, length: { maximum: 240 }
  validates :latitude, numericality: { greater_than_or_equal_to: -90, less_than_or_equal_to: 90 }
  validates :longitude, numericality: { greater_than_or_equal_to: -180, less_than_or_equal_to: 180 }

  private

  def strip_text
    self.name = name.strip if name
    self.city = city.strip if city
  end
end
