using UnrealBuildTool;
public class Hearthvale : ModuleRules {
 public Hearthvale(ReadOnlyTargetRules Target) : base(Target) {
  PCHUsage = PCHUsageMode.UseExplicitOrSharedPCHs;
  PublicDependencyModuleNames.AddRange(new string[]{"Core","CoreUObject","Engine","InputCore","NetCore"});
 }
}