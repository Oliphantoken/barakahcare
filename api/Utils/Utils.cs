using System.Text.Json.Serialization;
namespace api.Utils;


[JsonConverter(typeof(JsonStringEnumConverter))]
public enum RewardType { Paid, Volunteering, Trading }

[JsonConverter(typeof(JsonStringEnumConverter))]
public enum ErrandStatus { Todo, Matched, InProgress, Cancelled, Paused, Completed }

[JsonConverter(typeof(JsonStringEnumConverter))]
public enum ErrandCategory { SelectCategory, Cleaning, Shopping, Babysitting }

[JsonConverter(typeof(JsonStringEnumConverter))]
public enum InterestStatus { Pending, Accepted, Declined }