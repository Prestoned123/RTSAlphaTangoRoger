using UnrealBuildTool;
public class HearthvaleEditorTarget : TargetRules {
 public HearthvaleEditorTarget(TargetInfo Target) : base(Target) {
  Type = TargetType.Editor;
  DefaultBuildSettings = BuildSettingsVersion.V8;
  IncludeOrderVersion = EngineIncludeOrderVersion.Unreal5_9;
  ExtraModuleNames.Add("Hearthvale");
 }
}