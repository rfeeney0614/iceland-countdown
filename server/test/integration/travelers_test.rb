require "test_helper"

class TravelersTest < ActionDispatch::IntegrationTest
  test "registers travelers and lists their saved origins" do
    assert_difference "Traveler.count", 2 do
      post "/api/travelers", params: { traveler: { name: "  Alex  ", city: "  Toronto, Canada  ", latitude: 43.65, longitude: -79.38 } }, as: :json
      assert_response :created
      assert_equal "Alex", response.parsed_body["name"]
      assert_equal "Toronto, Canada", response.parsed_body["city"]

      post "/api/travelers", params: { traveler: { name: "Sam", city: "Paris, France", latitude: 48.86, longitude: 2.35 } }, as: :json
      assert_response :created
    end

    get "/api/travelers", as: :json
    assert_response :success
    assert_equal [ "Alex", "Sam" ], response.parsed_body.map { |traveler| traveler["name"] }
    assert_equal [ "id", "name", "city", "latitude", "longitude" ].sort, response.parsed_body.first.keys.sort
  end

  test "rejects missing names and invalid coordinates" do
    assert_no_difference "Traveler.count" do
      post "/api/travelers", params: { traveler: { name: " ", city: "Somewhere", latitude: 91, longitude: -181 } }, as: :json
    end
    assert_response :unprocessable_entity
    assert response.parsed_body["errors"].any?
  end

  test "rejects non-numeric and missing coordinates" do
    assert_no_difference "Traveler.count" do
      post "/api/travelers", params: { traveler: { name: "Alex", city: "Somewhere", latitude: "invalid" } }, as: :json
    end
    assert_response :unprocessable_entity
  end
end
