module Api
  class TravelersController < ApplicationController
    def index
      render json: Traveler.order(:id).as_json(only: traveler_fields)
    end

    def create
      traveler = Traveler.new(traveler_params)

      if traveler.save
        render json: traveler.as_json(only: traveler_fields), status: :created
      else
        render json: { errors: traveler.errors.full_messages }, status: :unprocessable_entity
      end
    end

    private

    def traveler_params
      params.require(:traveler).permit(:name, :city, :latitude, :longitude)
    end

    def traveler_fields
      [ :id, :name, :city, :latitude, :longitude ]
    end
  end
end
